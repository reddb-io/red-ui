use gpui_kit::{Hsla, Pixels, px, rgba};
use serde::Deserialize;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Scheme {
    Light,
    Dark,
}

impl Scheme {
    pub const ALL: [Self; 2] = [Self::Light, Self::Dark];

    pub fn label(self) -> &'static str {
        match self {
            Self::Light => "Claro",
            Self::Dark => "Escuro",
        }
    }

    pub fn key(self) -> &'static str {
        match self {
            Self::Light => "light",
            Self::Dark => "dark",
        }
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Density {
    Tiny,
    Compact,
    Comfortable,
    Spacious,
}

impl Density {
    pub const ALL: [Self; 4] = [Self::Tiny, Self::Compact, Self::Comfortable, Self::Spacious];

    pub fn label(self) -> &'static str {
        match self {
            Self::Tiny => "Mínima",
            Self::Compact => "Compacta",
            Self::Comfortable => "Confortável",
            Self::Spacious => "Espaçosa",
        }
    }

    pub fn key(self) -> &'static str {
        match self {
            Self::Tiny => "tiny",
            Self::Compact => "compact",
            Self::Comfortable => "comfortable",
            Self::Spacious => "spacious",
        }
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Color(u32);

impl Color {
    #[inline]
    pub fn gpui(self) -> Hsla {
        rgba(self.0).into()
    }

    pub(crate) fn from_hex(value: &str) -> Option<Self> {
        let hex = value.strip_prefix('#')?;
        if !hex.bytes().all(|character| character.is_ascii_hexdigit()) {
            return None;
        }
        let packed = u32::from_str_radix(hex, 16).ok()?;
        match hex.len() {
            6 => Some(Self((packed << 8) | 255)),
            8 => Some(Self(packed)),
            _ => None,
        }
    }
}

impl<'de> Deserialize<'de> for Color {
    fn deserialize<D: serde::Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let value = String::deserialize(deserializer)?;
        Self::from_hex(&value)
            .ok_or_else(|| serde::de::Error::custom("expected #RRGGBB or #RRGGBBAA"))
    }
}

/// A semantic categorical series color from the current Color Scheme.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum SeriesRole {
    #[default]
    One,
    Two,
    Three,
    Four,
    Five,
    Six,
    /// Emphasizes a RedDB series in a comparison.
    Highlight,
}

impl SeriesRole {
    /// The six categorical roles in their default order.
    pub const CATEGORICAL: [Self; 6] = [
        Self::One, Self::Two, Self::Three, Self::Four, Self::Five, Self::Six,
    ];
}

#[derive(Clone, Copy, Deserialize)]
pub struct Palette {
    pub canvas: Color,
    pub ink: Color,
    pub muted: Color,
    pub border: Color,
    pub raised: Color,
    pub sunken: Color,
    pub navigation: Color,
    pub hover: Color,
    pub selected: Color,
    pub primary: Color,
    pub(crate) primary_active: Option<Color>,
    pub on_primary: Color,
    pub success: Color,
    pub success_surface: Color,
    pub danger: Color,
    pub danger_surface: Color,
    pub(crate) icon_action: Option<IconActionColors>,
    pub(crate) scrim: Option<Color>,
    pub(crate) feedback: Option<FeedbackPalette>,
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct IconActionColors {
    pub background: Color,
    pub foreground: Color,
    pub active: Color,
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct FeedbackColors {
    pub fill: Option<Color>,
    pub fill_active: Option<Color>,
    pub on_fill: Option<Color>,
    pub foreground: Color,
    pub surface: Color,
    pub border: Color,
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct FeedbackPalette {
    pub info: FeedbackColors,
    pub success: FeedbackColors,
    pub warning: FeedbackColors,
    pub danger: FeedbackColors,
    pub on_fill: Color,
}

#[derive(Deserialize)]
pub struct Type {
    pub body: f32,
    pub caption: f32,
    pub code: f32,
    pub heading: f32,
    pub title: f32,
    pub radius: f32,
    pub panel_radius: f32,
    pub(crate) label: Option<f32>,
    pub(crate) choice_radius: Option<f32>,
    pub(crate) loading_glyphs: Option<[GlyphSpacing; 3]>,
    pub(crate) line_heights: Option<TypeLineHeights>,
    pub(crate) weights: Option<TypeWeights>,
    skeleton_circle: Option<f32>,
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct TypeLineHeights {
    pub body: f32,
    pub caption: f32,
    pub code: f32,
    pub heading: f32,
    pub title: f32,
    /// Absent in an export older than the label role.
    pub label: Option<f32>,
    /// One line inside a chip, a key or a menu row.
    pub tight: Option<f32>,
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct TypeWeights {
    pub body: f32,
    pub caption: f32,
    pub code: f32,
    pub heading: f32,
    pub title: f32,
    pub label: f32,
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct GlyphSpacing {
    pub size: f32,
    pub gap: f32,
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct ChoiceSpacing {
    pub target: f32,
    pub glyph: f32,
    pub gap: f32,
    pub switch_track: f32,
    pub switch_thumb: f32,
}

/// All 23 canonical Density-driven spatial roles,
/// resolved 1:1 with Web CSS (`tokens-ir.json`) in logical pixels.
#[derive(Clone, Copy, Debug, PartialEq, Deserialize)]
pub struct SpatialRoles {
    /// The xs size step: a painted height for tags and dense inline parts, not a pointer target.
    /// A delivery older than the role reads 0 and takes its introduced size.
    #[serde(default)]
    pub control_height_xs: f32,
    pub control_height_sm: f32,
    pub control_height_md: f32,
    pub control_height_lg: f32,
    pub gap_sm: f32,
    pub gap_md: f32,
    pub gap_lg: f32,
    pub inset_sm: f32,
    pub inset_md: f32,
    pub inset_lg: f32,
    pub layout_gap_sm: f32,
    pub layout_gap_md: f32,
    pub layout_gap_lg: f32,
    pub section_inset: f32,
    pub section_gap: f32,
    pub icon_size_sm: f32,
    pub icon_size_md: f32,
    pub icon_size_lg: f32,
    /// The rail glyph, one size above a control's.
    pub icon_size_xl: f32,
    pub target_min: f32,
    pub switch_track_height: f32,
    pub switch_thumb_size: f32,
    /// Block padding of a table cell.
    pub table_inset: f32,
    /// Height of a one-line table row.
    pub table_row: f32,
}

impl SpatialRoles {
    #[inline] pub fn control_height_xs(self) -> Pixels { px(self.control_height_xs) }
    #[inline] pub fn control_height_sm(self) -> Pixels { px(self.control_height_sm) }
    #[inline] pub fn control_height_md(self) -> Pixels { px(self.control_height_md) }
    #[inline] pub fn control_height_lg(self) -> Pixels { px(self.control_height_lg) }
    #[inline] pub fn gap_sm(self) -> Pixels { px(self.gap_sm) }
    #[inline] pub fn gap_md(self) -> Pixels { px(self.gap_md) }
    #[inline] pub fn gap_lg(self) -> Pixels { px(self.gap_lg) }
    #[inline] pub fn inset_sm(self) -> Pixels { px(self.inset_sm) }
    #[inline] pub fn inset_md(self) -> Pixels { px(self.inset_md) }
    #[inline] pub fn inset_lg(self) -> Pixels { px(self.inset_lg) }
    #[inline] pub fn layout_gap_sm(self) -> Pixels { px(self.layout_gap_sm) }
    #[inline] pub fn layout_gap_md(self) -> Pixels { px(self.layout_gap_md) }
    #[inline] pub fn layout_gap_lg(self) -> Pixels { px(self.layout_gap_lg) }
    #[inline] pub fn section_inset(self) -> Pixels { px(self.section_inset) }
    #[inline] pub fn section_gap(self) -> Pixels { px(self.section_gap) }
    #[inline] pub fn icon_size_sm(self) -> Pixels { px(self.icon_size_sm) }
    #[inline] pub fn icon_size_md(self) -> Pixels { px(self.icon_size_md) }
    #[inline] pub fn icon_size_lg(self) -> Pixels { px(self.icon_size_lg) }
    #[inline] pub fn icon_size_xl(self) -> Pixels { px(self.icon_size_xl) }
    #[inline] pub fn target_min(self) -> Pixels { px(self.target_min) }
    #[inline] pub fn switch_track_height(self) -> Pixels { px(self.switch_track_height) }
    #[inline] pub fn switch_thumb_size(self) -> Pixels { px(self.switch_thumb_size) }
    #[inline] pub fn table_inset(self) -> Pixels { px(self.table_inset) }
    #[inline] pub fn table_row(self) -> Pixels { px(self.table_row) }
}

#[derive(Clone, Copy, Deserialize)]
pub struct Spacing {
    pub row: f32,
    pub cell_inset: f32,
    pub gap: f32,
    pub layout_gap: f32,
    pub section_inset: f32,
}

impl Spacing {
    pub fn row(self) -> Pixels {
        px(self.row)
    }
    pub fn cell_inset(self) -> Pixels {
        px(self.cell_inset)
    }
    pub fn gap(self) -> Pixels {
        px(self.gap)
    }
    pub fn layout_gap(self) -> Pixels {
        px(self.layout_gap)
    }
    pub fn section_inset(self) -> Pixels {
        px(self.section_inset)
    }
}

#[derive(Deserialize)]
struct Palettes {
    light: Palette,
    dark: Palette,
}

#[derive(Deserialize)]
struct SeriesColors {
    light: [Color; 7],
    dark: [Color; 7],
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct MeasureColors {
    pub muted_surface: Color,
    pub info: Color,
    pub warning: Color,
    pub primary_text: Option<Color>,
}

#[derive(Deserialize)]
struct MeasurePalettes {
    light: MeasureColors,
    dark: MeasureColors,
}

#[derive(Clone, Copy, Deserialize)]
struct ContentControlHeights {
    small: f32,
    large: f32,
}

#[derive(Deserialize)]
struct Densities<T> {
    tiny: T,
    compact: T,
    comfortable: T,
    spacious: T,
}

impl<T: Copy> Densities<T> {
    fn get(&self, density: Density) -> T {
        match density {
            Density::Tiny => self.tiny,
            Density::Compact => self.compact,
            Density::Comfortable => self.comfortable,
            Density::Spacious => self.spacious,
        }
    }
}

/// Global motion expressiveness axis.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum MotionLevel {
    /// Reduced motion / zero displacement (fades and subtle ring only).
    Calm,
    /// Tactile press compression and smooth spatial slides for applications (default).
    #[default]
    Tactile,
    /// Expressive hover lift, sheen, and radial bursts for marketing & onboarding.
    Expressive,
    /// Playful overshoot springs and milestone celebrations for games & achievements.
    Playful,
}

impl MotionLevel {
    pub const ALL: [Self; 4] = [Self::Calm, Self::Tactile, Self::Expressive, Self::Playful];

    /// Respect the platform preference even for an explicitly scoped level.
    pub const fn resolve(self, reduced: bool) -> Self {
        if reduced { Self::Calm } else { self }
    }

    pub fn key(self) -> &'static str {
        match self {
            Self::Calm => "calm",
            Self::Tactile => "tactile",
            Self::Expressive => "expressive",
            Self::Playful => "playful",
        }
    }
}

/// Numeric motion parameters projected 1:1 from `tokens-ir.json`.
#[derive(Clone, Copy, Debug, PartialEq, Deserialize)]
pub struct MotionSpec {
    pub press_scale: f32,
    pub hover_lift_px: f32,
    pub sheen_opacity: f32,
    pub glow_opacity: f32,
    pub press_duration_ms: u32,
    pub slide_duration_ms: u32,
    pub spring_overshoot: f32,
    pub celebration_particles: usize,
}

impl MotionSpec {
    pub fn default_for(level: MotionLevel) -> Self {
        match level {
            MotionLevel::Calm => Self {
                press_scale: 1.0,
                hover_lift_px: 0.0,
                sheen_opacity: 0.0,
                glow_opacity: 0.0,
                press_duration_ms: 0,
                slide_duration_ms: 0,
                spring_overshoot: 0.0,
                celebration_particles: 0,
            },
            MotionLevel::Tactile => Self {
                press_scale: 0.975,
                hover_lift_px: 0.0,
                sheen_opacity: 0.14,
                glow_opacity: 0.08,
                press_duration_ms: 110,
                slide_duration_ms: 180,
                spring_overshoot: 0.06,
                celebration_particles: 0,
            },
            MotionLevel::Expressive => Self {
                press_scale: 0.96,
                hover_lift_px: 2.0,
                sheen_opacity: 0.28,
                glow_opacity: 0.22,
                press_duration_ms: 140,
                slide_duration_ms: 240,
                spring_overshoot: 0.24,
                celebration_particles: 16,
            },
            MotionLevel::Playful => Self {
                press_scale: 0.93,
                hover_lift_px: 3.0,
                sheen_opacity: 0.4,
                glow_opacity: 0.34,
                press_duration_ms: 180,
                slide_duration_ms: 280,
                spring_overshoot: 0.44,
                celebration_particles: 28,
            },
        }
    }
}

#[derive(Deserialize)]
struct Motions {
    calm: MotionSpec,
    tactile: MotionSpec,
    expressive: MotionSpec,
    playful: MotionSpec,
}

impl Motions {
    fn get(&self, level: MotionLevel) -> MotionSpec {
        match level {
            MotionLevel::Calm => self.calm,
            MotionLevel::Tactile => self.tactile,
            MotionLevel::Expressive => self.expressive,
            MotionLevel::Playful => self.playful,
        }
    }
}

#[derive(Deserialize)]
pub(crate) struct Tokens {
    #[serde(rename = "type")]
    typography: Type,
    palettes: Palettes,
    measure_colors: Option<MeasurePalettes>,
    series_colors: Option<SeriesColors>,
    spacing: Densities<Spacing>,
    spatial_roles: Option<Densities<SpatialRoles>>,
    motion: Option<Motions>,
    pub(crate) press_easing: Option<[f32; 4]>,
    pub(crate) sheen_easing: Option<[f32; 4]>,
    pub(crate) sheen_duration_ms: Option<u32>,
    choice_spacing: Option<Densities<ChoiceSpacing>>,
    loading_icons: Option<Densities<[f32; 3]>>,
    content_control_heights: Option<Densities<ContentControlHeights>>,
    control_insets: Densities<f32>,
    trail_gaps: Option<Densities<f32>>,
    description_list_breakpoint: Option<f32>,
}

impl Tokens {
    pub(crate) fn validate(&self) -> Result<(), String> {
        let t = self.typography();
        if ![t.body, t.caption, t.code, t.heading, t.title]
            .into_iter()
            .all(|size| size.is_finite() && size > 0.)
            || ![t.radius, t.panel_radius]
                .into_iter()
                .all(|radius| radius.is_finite() && radius >= 0.)
            || t.label.is_some_and(|size| !size.is_finite() || size <= 0.)
            || t.line_heights.is_some_and(|height| {
                [
                    height.body,
                    height.caption,
                    height.code,
                    height.heading,
                    height.title,
                    height.label.unwrap_or(1.5),
                    height.tight.unwrap_or(1.1),
                ]
                .into_iter()
                .any(|value| !value.is_finite() || value <= 0.)
            })
            || t.weights.is_some_and(|weight| {
                [
                    weight.body,
                    weight.caption,
                    weight.code,
                    weight.heading,
                    weight.title,
                    weight.label,
                ]
                .into_iter()
                .any(|value| !(100. ..=900.).contains(&value))
            })
            || t.choice_radius
                .is_some_and(|radius| !radius.is_finite() || radius < 0.)
            || t.loading_glyphs.is_some_and(|glyphs| {
                glyphs.iter().any(|glyph| {
                    !glyph.size.is_finite()
                        || glyph.size <= 0.
                        || !glyph.gap.is_finite()
                        || glyph.gap < 0.
                })
            })
            || t.skeleton_circle
                .is_some_and(|size| !size.is_finite() || size <= 0.)
        {
            return Err("type contains invalid font sizes or radii".into());
        }
        if self.description_list_breakpoint.is_some_and(|width| !width.is_finite() || width <= 0.) {
            return Err("description list breakpoint must be positive and finite".into());
        }
        for density in Density::ALL {
            let s = self.spacing(density);
            let control = self.control_insets.get(density);
            let choice = self.choice_spacing(density);
            let (small, large) = self.content_control_heights(density);
            if ![
                s.row,
                s.cell_inset,
                s.gap,
                s.layout_gap,
                s.section_inset,
                control,
                self.trail_gap(density).as_f32(),
            ]
            .into_iter()
            .all(|size| size.is_finite() && size >= 0.)
                || s.row == 0.
                || !self
                    .loading_icons(density)
                    .into_iter()
                    .all(|size| size.is_finite() && size > 0.)
                || ![small, large]
                    .into_iter()
                    .all(|size| size > px(0.) && size < px(f32::INFINITY))
                || control < s.gap / 2.
                || ![
                    choice.target,
                    choice.glyph,
                    choice.switch_track,
                    choice.switch_thumb,
                ]
                .into_iter()
                .all(|size| size.is_finite() && size > 0.)
                || !choice.gap.is_finite()
                || choice.gap < 0.
                || choice.glyph > choice.target
                || choice.switch_track > choice.target
                || choice.switch_thumb >= choice.switch_track
            {
                return Err(format!(
                    "invalid spacing or control inset at density {}",
                    density.key()
                ));
            }
        }
        Ok(())
    }

    pub(crate) fn choice_spacing(&self, density: Density) -> ChoiceSpacing {
        if let Some(spacing) = &self.choice_spacing {
            return spacing.get(density);
        }
        let spacing = self.spacing(density);
        ChoiceSpacing {
            target: spacing.row,
            glyph: spacing.row / 2.,
            gap: spacing.gap / 2.,
            switch_track: spacing.row * 0.75,
            switch_thumb: spacing.row / 2.,
        }
    }

    pub(crate) fn trail_gap(&self, density: Density) -> Pixels {
        self.trail_gaps
            .as_ref()
            .map_or_else(|| self.spacing(density).gap(), |gaps| px(gaps.get(density)))
    }

    pub(crate) fn description_list_breakpoint(&self) -> Pixels {
        px(self.description_list_breakpoint.unwrap_or(448.))
    }

    pub(crate) fn motion_spec(&self, level: MotionLevel) -> MotionSpec {
        self.motion
            .as_ref()
            .map_or_else(|| MotionSpec::default_for(level), |m| m.get(level))
    }

    pub fn typography(&self) -> &Type {
        &self.typography
    }

    pub(crate) fn loading_icons(&self, density: Density) -> [f32; 3] {
        self.loading_icons.as_ref().map_or_else(
            || [self.choice_spacing(density).glyph; 3],
            |icons| icons.get(density),
        )
    }

    pub(crate) fn content_control_heights(&self, density: Density) -> (Pixels, Pixels) {
        self.content_control_heights.as_ref().map_or_else(
            || (self.spacing(density).row(), self.spacing(density).row()),
            |heights| {
                let sizes = heights.get(density);
                (px(sizes.small), px(sizes.large))
            },
        )
    }

    pub(crate) fn skeleton_circle(&self) -> Pixels {
        px(self.typography.skeleton_circle.unwrap_or(48.))
    }

    pub fn palette(&self, scheme: Scheme) -> &Palette {
        match scheme {
            Scheme::Light => &self.palettes.light,
            Scheme::Dark => &self.palettes.dark,
        }
    }

    pub(crate) fn measure_colors(&self, scheme: Scheme) -> MeasureColors {
        if let Some(colors) = &self.measure_colors {
            return match scheme {
                Scheme::Light => colors.light,
                Scheme::Dark => colors.dark,
            };
        }
        let palette = self.palette(scheme);
        MeasureColors {
            muted_surface: palette.border,
            info: palette.ink,
            warning: palette.ink,
            primary_text: None,
        }
    }

    pub(crate) fn series_color(&self, scheme: Scheme, role: SeriesRole) -> Color {
        self.series_colors.as_ref().map_or_else(
            || self.palette(scheme).ink,
            |colors| {
                let palette = match scheme {
                    Scheme::Light => &colors.light,
                    Scheme::Dark => &colors.dark,
                };
                palette[role as usize]
            },
        )
    }

    pub fn spacing(&self, density: Density) -> Spacing {
        self.spacing.get(density)
    }

    /// All 20 canonical Density spatial roles, 1:1 with Web CSS.
    pub fn spatial_roles(&self, density: Density) -> SpatialRoles {
        if let Some(roles) = &self.spatial_roles {
            let mut roles = roles.get(density);
            if roles.control_height_xs == 0. {
                roles.control_height_xs = introduced_control_height_xs(density);
            }
            return roles;
        }
        let s = self.spacing(density);
        let choice = self.choice_spacing(density);
        let (small, large) = self.content_control_heights(density);
        let [icon_sm, icon_md, icon_lg] = self.loading_icons(density);
        // A delivery older than these roles gets the sizes they were introduced with.
        let (icon_size_xl, table_inset, table_row) = match density {
            Density::Tiny => (20., 2., 28.),
            Density::Compact => (20., 4., 32.),
            Density::Comfortable => (24., 8., 40.),
            Density::Spacious => (28., 12., 48.),
        };
        SpatialRoles {
            control_height_xs: introduced_control_height_xs(density),
            control_height_sm: small.as_f32(),
            control_height_md: s.row,
            control_height_lg: large.as_f32(),
            gap_sm: choice.gap,
            gap_md: s.gap,
            gap_lg: self.trail_gap(density).as_f32(),
            inset_sm: self.control_insets.get(density),
            inset_md: s.cell_inset,
            inset_lg: s.cell_inset * 1.5,
            layout_gap_sm: s.layout_gap,
            layout_gap_md: s.section_inset,
            layout_gap_lg: s.section_inset + s.gap,
            section_inset: s.section_inset * 2.,
            section_gap: s.section_inset * 2. + s.layout_gap,
            icon_size_sm: icon_sm,
            icon_size_md: icon_md,
            icon_size_lg: icon_lg,
            icon_size_xl,
            target_min: choice.target,
            switch_track_height: choice.switch_track,
            switch_thumb_size: choice.switch_thumb,
            table_inset,
            table_row,
        }
    }

    pub fn control_inset(&self, density: Density) -> Pixels {
        px(self.control_insets.get(density))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::DesignSystemBundle;

    #[test]
    fn legacy_motion_defaults_match_the_bundled_specifications() {
        let tokens = DesignSystemBundle::bundled().primary.tokens;
        let motion = tokens.motion.as_ref().expect("bundled motion specifications");
        for level in MotionLevel::ALL {
            assert_eq!(motion.get(level), MotionSpec::default_for(level), "{level:?}");
        }
    }

    #[test]
    fn reduced_motion_overrides_each_level_without_losing_the_request() {
        for level in MotionLevel::ALL {
            assert_eq!(level.resolve(true), MotionLevel::Calm);
            assert_eq!(level.resolve(false), level);
        }
    }

    #[test]
    fn exports_both_schemes_with_the_requested_palette() {
        let bundle = DesignSystemBundle::bundled().primary;
        let tokens = bundle.tokens;
        assert!(!bundle.themes[0].mode.is_dark());
        assert!(bundle.themes[1].mode.is_dark());
        let (light, dark) = match bundle.source.direction {
            crate::ThemeDirection::Application => (0xffffffff, 0x12141bff),
            crate::ThemeDirection::Marketing => (0xf4f5f7ff, 0x07080aff),
        };
        assert_eq!(tokens.palette(Scheme::Light).canvas.0, light);
        assert_eq!(tokens.palette(Scheme::Dark).canvas.0, dark);
        assert_eq!(
            tokens.palette(Scheme::Light).primary.0,
            tokens.palette(Scheme::Dark).primary.0
        );
    }

    #[test]
    fn all_four_local_densities_resolve_to_distinct_tokenized_geometry() {
        let tokens = DesignSystemBundle::bundled().primary.tokens;
        assert_eq!(
            Density::ALL.map(|density| tokens.spacing(density).row),
            [24., 28., 32., 40.]
        );
        assert_eq!(
            Density::ALL.map(|density| tokens.spacing(density).cell_inset),
            [12., 14., 16., 20.]
        );
        assert_eq!(
            Density::ALL.map(|density| tokens.spatial_roles(density).gap_sm),
            [2., 4., 4., 8.]
        );
        assert_eq!(
            Density::ALL.map(|density| tokens.spatial_roles(density).table_row),
            [28., 32., 40., 48.]
        );
        assert_eq!(
            Density::ALL.map(|density| tokens.spatial_roles(density).icon_size_xl),
            [20., 20., 24., 28.]
        );
        assert_eq!(
            Density::ALL.map(|density| tokens.spatial_roles(density).section_gap),
            [40., 48., 64., 96.]
        );
    }
}

/// The xs control height each stop shipped with, for a delivery older than the role.
fn introduced_control_height_xs(density: Density) -> f32 {
    match density {
        Density::Tiny => 16.,
        Density::Compact => 18.,
        Density::Comfortable => 20.,
        Density::Spacious => 24.,
    }
}
