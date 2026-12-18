use crate::Appearance;
use gpui_kit::{
    Animation, AnimationExt as _, AnyElement, App, BoxShadow, Div, ElementId, InteractiveElement,
    IntoElement, MouseButton, ParentElement, Pixels, StatefulInteractiveElement, Styled, Window,
    div, linear_color_stop, linear_gradient, px, relative, white,
};
use std::{cell::Cell, rc::Rc, time::Duration};

/// A zero-blur spread shadow fills transparent controls on the WebGL
/// backend. Use the same two-pixel stroke as the tab strip there.
pub(super) fn focus_ring(
    style: gpui_kit::StyleRefinement,
    color: gpui_kit::Hsla,
) -> gpui_kit::StyleRefinement {
    #[cfg(target_family = "wasm")]
    return style.border_2().border_color(color);
    #[cfg(not(target_family = "wasm"))]
    style.shadow(vec![
        BoxShadow::new(px(0.), px(0.), color).spread_radius(px(2.)),
    ])
}

const DEFAULT_CURVE: [f32; 4] = [0.2, 0., 0., 1.];

/// CSS cubic-bezier uses elapsed time as x. Invert x before evaluating y.
fn eased(time: f32, [x1, y1, x2, y2]: [f32; 4]) -> f32 {
    if time <= 0. || time >= 1. {
        return time.clamp(0., 1.);
    }
    let cubic = |t: f32, a: f32, b: f32| {
        let s = 1. - t;
        3. * s * s * t * a + 3. * s * t * t * b + t * t * t
    };
    let (mut lo, mut hi) = (0., 1.);
    for _ in 0..12 {
        let mid = (lo + hi) * 0.5;
        if cubic(mid, x1, x2) < time {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    cubic((lo + hi) * 0.5, y1, y2)
}

/// A newly mounted switch starts at its real position. When the user reverses
/// a transition, the next segment starts at the last painted value.
#[derive(Clone, Copy)]
struct Transition {
    target: bool,
    from: f32,
    value: f32,
    start: Duration,
}

impl Transition {
    fn resting(target: bool) -> Self {
        let value = if target { 1. } else { 0. };
        Self {
            target,
            from: value,
            value,
            start: Duration::ZERO,
        }
    }

    fn sample(&mut self, target: bool, now: Duration, ms: u32, curve: [f32; 4]) -> bool {
        if ms == 0 {
            *self = Self::resting(target);
            return false;
        }
        if target != self.target {
            self.start = now;
            self.target = target;
            self.from = self.value;
        }
        let end = if target { 1. } else { 0. };
        if self.from == end || self.value == end {
            return false;
        }
        let t = (now.saturating_sub(self.start).as_secs_f32() * 1000. / ms as f32).min(1.);
        self.value = if t == 1. {
            end
        } else {
            self.from + (end - self.from) * eased(t, curve)
        };
        t < 1.
    }
}

/// Animate a binary transition, including interrupted reversals.
pub(super) fn transition_progress(
    id: ElementId,
    checked: bool,
    ms: u32,
    appearance: &Appearance,
    window: &mut Window,
    cx: &mut App,
) -> f32 {
    let now = cx.background_executor().now();
    let state = window.use_keyed_state((id, "transition-progress"), cx, |_, _| {
        (now, Cell::new(Transition::resting(checked)))
    });
    let (epoch, transition) = state.read(cx);
    let mut next = transition.get();
    if next.sample(
        checked,
        now.duration_since(*epoch),
        ms,
        appearance
            .system
            .tokens
            .press_easing
            .unwrap_or(DEFAULT_CURVE),
    ) {
        window.request_animation_frame();
    }
    transition.set(next);
    next.value
}

#[derive(Clone, Copy, Default, PartialEq)]
struct Interaction {
    hover: bool,
    pointer: bool,
    keyboard: bool,
}

#[derive(Clone, Copy)]
pub(super) struct ControlFrame {
    pub hovered: bool,
    pub pressed: bool,
    pub scale: f32,
    pub lift: Pixels,
    pub glow: f32,
    pub sweep: Option<f32>,
}

/// Selection controls compress in place, without a button's lift or sheen.
pub(super) fn selection_motion<E: Styled + StatefulInteractiveElement>(
    el: E,
    id: ElementId,
    appearance: &Appearance,
    disabled: bool,
    window: &mut Window,
    cx: &mut App,
) -> (E, ControlFrame) {
    interaction(el, id, appearance, disabled, false, window, cx)
}

/// Keep the input target stationary. Only the painted surface moves.
/// Key and pointer listeners observe the native control without handling activation.
pub(super) fn control_motion<E: Styled + StatefulInteractiveElement>(
    el: E,
    id: ElementId,
    appearance: &Appearance,
    disabled: bool,
    window: &mut Window,
    cx: &mut App,
) -> (E, ControlFrame) {
    interaction(el, id, appearance, disabled, true, window, cx)
}

fn interaction<E: Styled + StatefulInteractiveElement>(
    el: E,
    id: ElementId,
    appearance: &Appearance,
    disabled: bool,
    lift: bool,
    window: &mut Window,
    cx: &mut App,
) -> (E, ControlFrame) {
    let spec = appearance.motion_spec();
    let now = cx.background_executor().now();
    let state = window.use_keyed_state((id, "control-motion"), cx, |_, _| {
        (
            now,
            Rc::new(Cell::new(Interaction::default())),
            Cell::new((Transition::resting(false), Transition::resting(false))),
        )
    });
    let (epoch, input, animation) = state.read(cx);
    let time = now.duration_since(*epoch);
    if disabled {
        input.set(Interaction::default());
    }
    let current = input.get();
    let pressed = current.keyboard || current.pointer;
    let (mut hover, mut press) = animation.get();
    let ms = if disabled { 0 } else { spec.press_duration_ms };
    let curve = appearance
        .system
        .tokens
        .press_easing
        .unwrap_or(DEFAULT_CURVE);
    let animate_hover = hover.sample(current.hover && lift, time, ms, curve);
    let animate_press = press.sample(pressed, time, ms, curve);
    // The sweep uses the same slow-duration multiplier as .reddb-sheen.
    let sweep_ms = appearance.system.tokens.sheen_duration_ms.unwrap_or(580);
    let progress = time.saturating_sub(hover.start).as_secs_f32() * 1000. / sweep_ms.max(1) as f32;
    let sweep =
        (lift && ms > 0 && current.hover && !pressed && spec.sheen_opacity > 0. && progress < 1.)
            .then(|| {
                eased(
                    progress,
                    appearance
                        .system
                        .tokens
                        .sheen_easing
                        .unwrap_or(DEFAULT_CURVE),
                )
            });
    if animate_hover || animate_press || sweep.is_some() {
        window.request_animation_frame();
    }
    animation.set((hover, press));
    let frame = ControlFrame {
        hovered: current.hover,
        pressed,
        scale: 1. - (1. - spec.press_scale) * press.value,
        lift: px(spec.hover_lift_px * hover.value * (1. - press.value)),
        glow: spec.glow_opacity * hover.value,
        sweep,
    };
    if disabled {
        return (el, frame);
    }
    let change = |apply: fn(&mut Interaction, bool)| {
        let input = input.clone();
        move |next: bool, window: &mut Window| {
            let mut flags = input.get();
            apply(&mut flags, next);
            if flags != input.replace(flags) {
                window.refresh();
            }
        }
    };
    let over = change(|flags, on| {
        flags.hover = on;
        if !on {
            flags.pointer = false;
        }
    });
    let down = change(|flags, on| flags.pointer = on);
    let up = down.clone();
    let outside = down.clone();
    let key_down = change(|flags, on| flags.keyboard = on);
    let key_up = key_down.clone();
    let el = el
        .on_hover(move |active, window, _| over(*active, window))
        .on_mouse_down(MouseButton::Left, move |_, window, _| down(true, window))
        .on_mouse_up(MouseButton::Left, move |_, window, _| up(false, window))
        .on_mouse_up_out(MouseButton::Left, move |_, window, _| {
            outside(false, window)
        })
        .on_key_down(move |e, window, _| {
            key_down(
                matches!(e.keystroke.key.as_str(), "space" | "enter"),
                window,
            );
        })
        .on_key_up(move |e, window, _| {
            if matches!(e.keystroke.key.as_str(), "space" | "enter") {
                key_up(false, window);
            }
        });
    (el, frame)
}

impl ControlFrame {
    /// A tab or toggle can change its painted bounds without disturbing
    /// neighbouring segments or their keyboard focus targets.
    pub(super) fn selection_face(&self, a: &Appearance, selected: bool) -> Div {
        let palette = a.palette();
        let mut face = div().rounded(a.radius());
        if selected {
            face = face.bg(palette.selected.gpui());
        } else if self.hovered || self.pressed {
            face = face.bg(palette.hover.gpui());
        }
        self.face(a, face, false)
    }

    /// GPUI doesn't scale a DOM subtree. Center the painted face inside
    /// the original bounds so a press can never reflow adjacent controls.
    pub(super) fn face(&self, a: &Appearance, face: Div, sheen: bool) -> Div {
        let mut face = face
            .relative()
            .w(relative(self.scale))
            .h(relative(self.scale));
        if sheen && self.glow > 0. {
            let glow = a
                .palette()
                .primary
                .gpui()
                .opacity((self.glow * 1.8).min(1.));
            face = face.shadow(vec![
                BoxShadow::new(px(0.), px(6.), glow)
                    .blur_radius(px(20.))
                    .spread_radius(px(-4.)),
            ]);
        }
        if sheen && let Some(t) = self.sweep {
            let opacity = (t.min(1. - t) * 5.).min(1.) * a.motion_spec().sheen_opacity * 1.4;
            let clear = linear_color_stop(white().opacity(0.), 0.);
            let peak = linear_color_stop(white().opacity(opacity), 1.);
            let stripe = div()
                .absolute()
                .left(relative(-1.4 + 3.8 * t))
                .size_full()
                .flex()
                .child(
                    div()
                        .flex_1()
                        .h_full()
                        .bg(linear_gradient(110., clear, peak)),
                )
                .child(
                    div()
                        .flex_1()
                        .h_full()
                        .bg(linear_gradient(290., clear, peak)),
                );
            face = face.overflow_hidden().child(stripe);
        }
        div()
            .absolute()
            .left_0()
            .top(-self.lift)
            .size_full()
            .flex()
            .items_center()
            .justify_center()
            .child(face)
    }
}

/// Applies subtle tactile press feedback (`top(+1px)` while active) when the
/// current `MotionLevel` enables tactile press (`press_scale < 1.0`).
/// Collapses to a no-op under `MotionLevel::Calm` or when disabled.
pub(crate) fn with_tactile_press<E: Styled + InteractiveElement + StatefulInteractiveElement>(
    el: E,
    appearance: &Appearance,
    disabled: bool,
) -> E {
    if disabled || appearance.motion_spec().press_scale >= 0.999 {
        el
    } else {
        el.relative().active(|style| style.top(px(1.)))
    }
}

/// Applies card/surface hover lift and ambient glow driven by `Appearance::motion_spec()`.
/// - `Calm`: static (no lift, no glow)
/// - `Tactile`: subtle ambient hover shadow (`glow_opacity: 0.08`)
/// - `Expressive` / `Playful`: `-2px` / `-3px` lift + stronger ambient shadow
pub(crate) fn with_hover_lift<E: Styled + InteractiveElement>(
    el: E,
    appearance: &Appearance,
    disabled: bool,
) -> E {
    if disabled {
        return el;
    }
    let motion = appearance.motion_spec();
    let lift = motion.hover_lift_px;
    let glow_alpha = (motion.glow_opacity * 0.65).min(0.35);
    if lift <= 0.0 && glow_alpha <= 0.0 {
        return el;
    }
    let shadow_color = appearance.palette().ink.gpui().opacity(glow_alpha);
    el.relative().hover(move |style| {
        let style = if lift > 0.0 {
            style.top(px(-lift))
        } else {
            style
        };
        if glow_alpha > 0.0 {
            style.shadow(vec![
                BoxShadow::new(px(0.), px(6.), shadow_color).blur_radius(px(16.)),
            ])
        } else {
            style
        }
    })
}

/// Animates a floating overlay surface (Popover, Tooltip, LinkPreview, Menu)
/// popping into place over `press_duration_ms` with cubic ease-out (`0ms` static on `Calm`).
pub(crate) fn surface_pop<E: Styled + IntoElement + 'static>(
    el: E,
    id: impl Into<ElementId>,
    appearance: &Appearance,
) -> AnyElement {
    let ms = appearance.motion_spec().press_duration_ms;
    if ms == 0 {
        return el.into_any_element();
    }
    el.with_animation(
        id,
        Animation::new(Duration::from_millis(u64::from(ms))),
        move |el, progress| {
            let remaining = (1.0 - progress).powi(3);
            el.relative()
                .top(px(-4.) * remaining)
                .opacity((1.0 - remaining).clamp(0.0, 1.0))
        },
    )
    .into_any_element()
}

/// Animates a panel, notification, disclosure, accordion, or tab reveal gliding in
/// from `(dx, dy)` over `slide_duration_ms` with cubic ease-out (`0ms` static on `Calm`).
pub(crate) fn slide_reveal<E: Styled + IntoElement + 'static>(
    el: E,
    id: impl Into<ElementId>,
    appearance: &Appearance,
    dx: Pixels,
    dy: Pixels,
) -> AnyElement {
    let ms = appearance.motion_spec().slide_duration_ms;
    if ms == 0 {
        return el.into_any_element();
    }
    el.with_animation(
        id,
        Animation::new(Duration::from_millis(u64::from(ms))),
        move |el, progress| {
            let remaining = (1.0 - progress).powi(3);
            el.relative()
                .left(dx * remaining)
                .top(dy * remaining)
                .opacity((1.0 - remaining).clamp(0.0, 1.0))
        },
    )
    .into_any_element()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn css_curve_is_solved_at_elapsed_time() {
        // At parameter 0.5 the control curve passes through (0.2, 0.5).
        assert!((eased(0.2, DEFAULT_CURVE) - 0.5).abs() < 0.001);
    }

    #[test]
    fn transitions_reverse_in_place_and_settle_immediately_when_motion_is_off() {
        let mut thumb = Transition::resting(true);
        assert!(!thumb.sample(true, Duration::ZERO, 200, DEFAULT_CURVE));
        assert_eq!(thumb.value, 1.);
        assert!(thumb.sample(false, Duration::ZERO, 200, DEFAULT_CURVE));
        let halfway = Duration::from_millis(100);
        assert!(thumb.sample(false, halfway, 200, DEFAULT_CURVE));
        let at_reversal = thumb.value;
        assert!(at_reversal > 0. && at_reversal < 1.);
        assert!(thumb.sample(true, halfway, 200, DEFAULT_CURVE));
        assert_eq!(thumb.value, at_reversal);
        assert!(!thumb.sample(true, halfway, 0, DEFAULT_CURVE));
        assert_eq!(thumb.value, 1.);
        assert!(!thumb.sample(false, halfway, 0, DEFAULT_CURVE));
        assert_eq!(thumb.value, 0.);
    }
}
