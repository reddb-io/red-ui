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

#[derive(Deserialize)]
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
    pub on_primary: Color,
    pub success: Color,
    pub success_surface: Color,
    pub danger: Color,
    pub danger_surface: Color,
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
}

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct ChoiceSpacing {
    pub target: f32,
    pub glyph: f32,
    pub gap: f32,
    pub switch_track: f32,
    pub switch_thumb: f32,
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

#[derive(Clone, Copy, Deserialize)]
pub(crate) struct MeasureColors {
    pub muted_surface: Color,
    pub info: Color,
    pub warning: Color,
}

#[derive(Deserialize)]
struct MeasurePalettes {
    light: MeasureColors,
    dark: MeasureColors,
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

#[derive(Deserialize)]
pub(crate) struct Tokens {
    #[serde(rename = "type")]
    typography: Type,
    palettes: Palettes,
    measure_colors: Option<MeasurePalettes>,
    spacing: Densities<Spacing>,
    choice_spacing: Option<Densities<ChoiceSpacing>>,
    control_insets: Densities<f32>,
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
            || t.choice_radius
                .is_some_and(|radius| !radius.is_finite() || radius < 0.)
        {
            return Err("type contains invalid font sizes or radii".into());
        }
        for density in Density::ALL {
            let s = self.spacing(density);
            let control = self.control_insets.get(density);
            let choice = self.choice_spacing(density);
            if ![
                s.row,
                s.cell_inset,
                s.gap,
                s.layout_gap,
                s.section_inset,
                control,
            ]
            .into_iter()
            .all(|size| size.is_finite() && size >= 0.)
                || s.row == 0.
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

    pub fn typography(&self) -> &Type {
        &self.typography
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
        }
    }

    pub fn spacing(&self, density: Density) -> Spacing {
        self.spacing.get(density)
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
    fn exports_both_gpui_themes_with_the_expected_application_palette() {
        let bundle = DesignSystemBundle::bundled();
        let tokens = bundle.tokens;
        assert!(!bundle.themes[0].mode.is_dark());
        assert!(bundle.themes[1].mode.is_dark());
        assert_eq!(tokens.palette(Scheme::Light).canvas.0, 0xffffffff);
        assert_eq!(tokens.palette(Scheme::Dark).canvas.0, 0x12141bff);
        assert_eq!(
            tokens.palette(Scheme::Light).primary.0,
            tokens.palette(Scheme::Dark).primary.0
        );
    }

    #[test]
    fn all_four_local_densities_resolve_to_distinct_tokenized_geometry() {
        let tokens = DesignSystemBundle::bundled().tokens;
        assert_eq!(
            Density::ALL.map(|density| tokens.spacing(density).row),
            [24., 28., 32., 40.]
        );
        assert_eq!(
            Density::ALL.map(|density| tokens.spacing(density).cell_inset),
            [12., 14., 16., 20.]
        );
    }
}
