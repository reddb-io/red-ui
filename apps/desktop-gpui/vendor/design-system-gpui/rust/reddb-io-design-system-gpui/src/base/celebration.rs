use super::{Tone, feedback};
use crate::{Appearance, MotionLevel};
use gpui_kit::{
    Animation, AnimationExt as _, AnyElement, App, IntoElement, ParentElement, RenderOnce,
    Styled as _, Window, div, px, relative,
};
use std::time::Duration;

/// Semantic positive-feedback celebration intensity.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum CelebrationIntensity {
    /// Quiet radiant ring confirmation without spatial particles.
    Subtle,
    /// Radial burst of theme-tokenized sparks from the element origin.
    #[default]
    Spark,
    /// Milestone celebration burst for high-value completions and achievements.
    Celebrate,
}

/// Deterministic radial spark particle matching Web `computeSparks`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct SparkParticle {
    pub dx: f32,
    pub dy: f32,
    pub size: f32,
    pub color_index: usize,
}

/// Computes deterministic golden-angle radial spark positions respecting `MotionLevel`.
pub fn compute_sparks(
    intensity: CelebrationIntensity,
    motion: MotionLevel,
    seed: usize,
) -> Vec<SparkParticle> {
    if matches!(motion, MotionLevel::Calm) || matches!(intensity, CelebrationIntensity::Subtle) {
        return Vec::new();
    }
    let base_count = match intensity {
        CelebrationIntensity::Subtle => 0.0_f32,
        CelebrationIntensity::Spark => 10.0,
        CelebrationIntensity::Celebrate => 24.0,
    };
    let motion_scale = match motion {
        MotionLevel::Calm | MotionLevel::Tactile => 0.0_f32,
        MotionLevel::Expressive => 1.0,
        MotionLevel::Playful => 1.45,
    };
    let count = (base_count * motion_scale).round().max(0.0) as usize;
    let radius_base = match intensity {
        CelebrationIntensity::Celebrate => 56.0_f32,
        _ => 34.0_f32,
    };
    let golden_angle = std::f32::consts::PI * (3.0 - 5.0_f32.sqrt());
    let mut out = Vec::with_capacity(count);
    for i in 0..count {
        let angle = (i as f32) * golden_angle + ((seed % 7) as f32) * 0.45;
        let radial_factor = 0.65 + ((((i * 37 + seed * 13) % 100) as f32) / 100.0) * 0.55;
        let radius = radius_base * radial_factor;
        let lift = if matches!(intensity, CelebrationIntensity::Celebrate) {
            10.0
        } else {
            4.0
        };
        out.push(SparkParticle {
            dx: angle.cos() * radius,
            dy: angle.sin() * radius - lift,
            size: (4 + ((i + seed) % 3)) as f32,
            color_index: (i + seed) % 4,
        });
    }
    out
}

/// Semantic positive-feedback and milestone celebration wrapper.
#[derive(IntoElement)]
pub struct Celebration {
    appearance: Appearance,
    intensity: CelebrationIntensity,
    tone: Tone,
    active: bool,
    seed: usize,
    children: crate::Children,
}

impl Celebration {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            intensity: CelebrationIntensity::Spark,
            tone: Tone::Success,
            active: false,
            seed: 1,
            children: crate::Children::new(),
        }
    }

    pub fn intensity(mut self, intensity: CelebrationIntensity) -> Self {
        self.intensity = intensity;
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn active(mut self, active: bool) -> Self {
        self.active = active;
        self
    }

    pub fn seed(mut self, seed: usize) -> Self {
        self.seed = seed;
        self
    }
}

impl ParentElement for Celebration {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Celebration {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let p = a.palette();
        let ring_color = feedback::colors(a, self.tone).border;
        let mut root = div().relative().flex().items_center().justify_center().children(self.children);

        if self.active && a.motion() != MotionLevel::Calm {
            let sparks = compute_sparks(self.intensity, a.motion(), self.seed);
            let palette = [
                p.primary,
                feedback::colors(a, Tone::Success).foreground,
                feedback::colors(a, Tone::Info).foreground,
                feedback::colors(a, Tone::Warning).foreground,
            ];
            let duration_ms = match self.intensity {
                CelebrationIntensity::Celebrate => 680_u64,
                _ => 520_u64,
            };
            let ring = div()
                .absolute()
                .inset_0()
                .rounded(a.panel_radius())
                .border_2()
                .border_color(ring_color.gpui())
                .with_animation(
                    ("celebration-ring", self.seed),
                    Animation::new(Duration::from_millis(520)),
                    |el, progress| el.opacity((1.0 - progress).max(0.0)),
                );
            let mut overlay = div().absolute().inset_0().child(ring);
            for (index, sp) in sparks.into_iter().enumerate() {
                let color = palette[sp.color_index % palette.len()];
                let spark = div()
                    .absolute()
                    .w(px(sp.size))
                    .h(px(sp.size))
                    .rounded_full()
                    .bg(color.gpui())
                    .with_animation(
                        ("celebration-spark", self.seed.wrapping_mul(64) + index),
                        Animation::new(Duration::from_millis(duration_ms)),
                        move |el, progress| {
                            let ease = 1.0 - (1.0 - progress).powi(3);
                            // From the centre of the content, as on the web.
                            el.left(relative(0.5))
                                .top(relative(0.5))
                                .ml(px(sp.dx * ease - sp.size / 2.0))
                                .mt(px(sp.dy * ease - sp.size / 2.0))
                                .opacity((1.0 - progress * progress).max(0.0))
                        },
                    );
                overlay = overlay.child(spark);
            }
            root = root.child(overlay);
        }
        root
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn calm_and_subtle_emit_zero_spatial_particles() {
        assert!(compute_sparks(CelebrationIntensity::Celebrate, MotionLevel::Calm, 1).is_empty());
        assert!(compute_sparks(CelebrationIntensity::Subtle, MotionLevel::Playful, 1).is_empty());
    }

    #[test]
    fn particle_budget_scales_monotonically_across_motion_levels() {
        let tactile = compute_sparks(CelebrationIntensity::Spark, MotionLevel::Tactile, 1).len();
        let expressive =
            compute_sparks(CelebrationIntensity::Spark, MotionLevel::Expressive, 1).len();
        let playful = compute_sparks(CelebrationIntensity::Spark, MotionLevel::Playful, 1).len();
        assert!(tactile == 0 && expressive > 0 && expressive < playful);
    }
}
