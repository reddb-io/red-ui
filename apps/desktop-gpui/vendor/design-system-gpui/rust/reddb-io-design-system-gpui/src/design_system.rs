use crate::{Color, Scheme, tokens::Tokens};
use gpui_kit::component::theme::{ThemeConfig, ThemeSet};
use gpui_kit::{App, Image, ImageFormat};
use serde::Deserialize;
use std::{borrow::Cow, fmt, rc::Rc, sync::Arc};

/// Schema version of the native Design System export accepted by this crate.
pub const DESIGN_SYSTEM_SCHEMA_VERSION: u64 = 1;

/// Visual direction, independent of the scheme, density and requested motion.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ThemeDirection {
    #[default]
    Application,
    Marketing,
}

impl ThemeDirection {
    /// The density this direction starts at while no region declares one.
    pub fn default_density(self) -> crate::Density {
        match self {
            Self::Application => crate::Density::Compact,
            Self::Marketing => crate::Density::Comfortable,
        }
    }
}

/// Provenance of the palette, spacing, typography and Brand assets.
#[derive(Debug, Deserialize)]
#[non_exhaustive]
pub struct DesignSystemSource {
    pub schema_version: u64,
    #[serde(default)]
    pub direction: ThemeDirection,
    pub revision: String,
    pub brand: String,
    pub reference_width: f32,
}

#[derive(Debug)]
#[non_exhaustive]
pub enum DesignSystemError {
    InvalidJson(serde_json::Error),
    UnsupportedSchema(u64),
    InvalidContract(String),
    InvalidBrand { asset: &'static str, detail: String },
    AlreadyInstalled,
}

impl fmt::Display for DesignSystemError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::InvalidJson(error) => write!(f, "invalid Design System JSON: {error}"),
            Self::UnsupportedSchema(version) => write!(
                f,
                "Design System schema {version} is unsupported (expected {DESIGN_SYSTEM_SCHEMA_VERSION})"
            ),
            Self::InvalidContract(detail) => write!(f, "invalid Design System contract: {detail}"),
            Self::InvalidBrand { asset, detail } => {
                write!(f, "invalid Brand asset {asset}: {detail}")
            }
            Self::AlreadyInstalled => {
                f.write_str("a Design System is already installed in this app")
            }
        }
    }
}

impl std::error::Error for DesignSystemError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            Self::InvalidJson(error) => Some(error),
            _ => None,
        }
    }
}

/// Bytes from the Brand release that produced the Design System export.
///
/// Both fonts must match the families named in the export. The horizontal PNG
/// marks use the light and dark variant respectively. Use slices to embed the
/// assets in a binary, or pass owned vectors to load them from a directory.
pub struct BrandAssets {
    fonts: [Cow<'static, [u8]>; 2],
    marks: [Cow<'static, [u8]>; 2],
}

impl BrandAssets {
    pub fn new(
        sans_font: impl Into<Cow<'static, [u8]>>,
        mono_font: impl Into<Cow<'static, [u8]>>,
        light_mark: impl Into<Cow<'static, [u8]>>,
        dark_mark: impl Into<Cow<'static, [u8]>>,
    ) -> Self {
        Self {
            fonts: [sans_font.into(), mono_font.into()],
            marks: [light_mark.into(), dark_mark.into()],
        }
    }

    pub fn bundled() -> Self {
        Self::new(
            include_bytes!("../assets/SpaceGrotesk.ttf").as_slice(),
            include_bytes!("../assets/JetBrainsMono.ttf").as_slice(),
            include_bytes!("../assets/reddb-horizontal-color-h32.png").as_slice(),
            include_bytes!("../assets/reddb-horizontal-inverse-h32.png").as_slice(),
        )
    }

    pub(crate) fn install(self, cx: &App) -> Result<[Arc<Image>; 2], DesignSystemError> {
        let marks = self
            .marks
            .map(|bytes| Arc::new(Image::from_bytes(ImageFormat::Png, bytes.into_owned())));
        for (mark, asset) in marks.iter().zip(["light mark", "dark mark"]) {
            mark.to_image_data(cx.svg_renderer()).map_err(|error| {
                DesignSystemError::InvalidBrand {
                    asset,
                    detail: error.to_string(),
                }
            })?;
        }
        cx.text_system()
            .add_fonts(Vec::from(self.fonts))
            .map_err(|error| DesignSystemError::InvalidBrand {
                asset: "fonts",
                detail: error.to_string(),
            })?;
        Ok(marks)
    }
}

#[derive(Deserialize)]
pub struct WorkspaceColors {
    pub edge: Color,
    pub focus: Color,
}

#[derive(Deserialize)]
pub(crate) struct WorkspaceRoles {
    pub(crate) light: WorkspaceColors,
    pub(crate) dark: WorkspaceColors,
}

#[derive(Deserialize)]
struct Export {
    #[serde(flatten)]
    source: DesignSystemSource,
    #[serde(flatten)]
    tokens: Tokens,
    workspace_colors: WorkspaceRoles,
    gpui_theme: ThemeSet,
}

/// A validated native export paired with its Brand assets.
/// Install it once with [crate::Appearance::install] before opening windows.
pub struct DesignSystemBundle {
    pub(crate) primary: ThemeProjection,
    pub(crate) alternate: Option<ThemeProjection>,
    pub(crate) brand: BrandAssets,
}

pub(crate) struct ThemeProjection {
    pub(crate) source: DesignSystemSource,
    pub(crate) tokens: Tokens,
    pub(crate) themes: [Rc<ThemeConfig>; 2],
    pub(crate) workspace: WorkspaceRoles,
}

impl DesignSystemBundle {
    pub fn bundled() -> Self {
        Self::from_json(
            include_str!("../assets/tokens.json"),
            BrandAssets::bundled(),
        )
        .expect("valid embedded RedDB Design System")
    }

    /// Decode the native JSON export. Checks both themes, the four density
    /// levels and shared color roles before touching GPUI application state.
    pub fn from_json(json: &str, brand: BrandAssets) -> Result<Self, DesignSystemError> {
        let mut document: serde_json::Value =
            serde_json::from_str(json).map_err(DesignSystemError::InvalidJson)?;
        let other = document
            .as_object_mut()
            .and_then(|map| map.remove("alternate_theme"));
        let primary = ThemeProjection::decode(document)?;
        let alternate = other.map(ThemeProjection::decode).transpose()?;
        if let Some(other) = &alternate {
            let base = &primary.source;
            let next = &other.source;
            if base.direction == next.direction
                || base.revision != next.revision
                || base.brand != next.brand
                || base.reference_width != next.reference_width
            {
                return Err(DesignSystemError::InvalidContract(
                    "theme directions must differ and share the same release, brand and reference width".into(),
                ));
            }
        }
        Ok(Self {
            primary,
            alternate,
            brand,
        })
    }

    pub fn source(&self) -> &DesignSystemSource {
        &self.primary.source
    }
}

impl ThemeProjection {
    fn decode(document: serde_json::Value) -> Result<Self, DesignSystemError> {
        let version = document["schema_version"].as_u64().ok_or_else(|| {
            DesignSystemError::InvalidContract("schema_version is required".into())
        })?;
        if version != DESIGN_SYSTEM_SCHEMA_VERSION {
            return Err(DesignSystemError::UnsupportedSchema(version));
        }
        let export: Export =
            serde_json::from_value(document).map_err(DesignSystemError::InvalidJson)?;
        let Export {
            source,
            tokens,
            workspace_colors: workspace,
            gpui_theme,
        } = export;
        if source.revision.trim().is_empty()
            || source.brand.trim().is_empty()
            || !source.reference_width.is_finite()
            || source.reference_width <= 0.
        {
            return Err(DesignSystemError::InvalidContract(
                "revision, brand and reference_width are required".into(),
            ));
        }
        tokens
            .validate()
            .map_err(DesignSystemError::InvalidContract)?;

        let [first, second] = gpui_theme.themes.try_into().map_err(|_| invalid_modes())?;
        let themes = match (first.mode.is_dark(), second.mode.is_dark()) {
            (false, true) => [first, second],
            (true, false) => [second, first],
            _ => return Err(invalid_modes()),
        };
        for (scheme, theme, roles) in [
            (Scheme::Light, &themes[0], &workspace.light),
            (Scheme::Dark, &themes[1], &workspace.dark),
        ] {
            validate_theme(theme, &tokens, roles, scheme)?;
        }
        Ok(Self {
            source,
            tokens,
            themes: themes.map(Rc::new),
            workspace,
        })
    }
}

fn invalid_modes() -> DesignSystemError {
    DesignSystemError::InvalidContract("gpui_theme needs one light theme and one dark theme".into())
}

fn validate_theme(
    theme: &ThemeConfig,
    tokens: &Tokens,
    roles: &WorkspaceColors,
    scheme: Scheme,
) -> Result<(), DesignSystemError> {
    let t = tokens.typography();
    if theme
        .font_family
        .as_deref()
        .is_none_or(|name| name.trim().is_empty())
        || theme
            .mono_font_family
            .as_deref()
            .is_none_or(|name| name.trim().is_empty())
        || theme.font_size != Some(t.body)
        || theme.mono_font_size != Some(t.code)
        || theme.radius.map(|radius| radius as f32) != Some(t.radius)
        || theme.radius_lg.map(|radius| radius as f32) != Some(t.panel_radius)
    {
        return Err(DesignSystemError::InvalidContract(format!(
            "font families, sizes and radii must match the {} GPUI theme",
            scheme.key()
        )));
    }
    let p = tokens.palette(scheme);
    let colors = &theme.colors;
    for (name, value, expected) in [
        ("background", colors.background.as_deref(), p.canvas),
        ("foreground", colors.foreground.as_deref(), p.ink),
        ("border", colors.border.as_deref(), p.border),
        ("input.border", colors.input.as_deref(), roles.edge),
        ("ring", colors.ring.as_deref(), roles.focus),
        ("primary.background", colors.primary.as_deref(), p.primary),
        (
            "primary.foreground",
            colors.primary_foreground.as_deref(),
            p.on_primary,
        ),
        (
            "selection.background",
            colors.selection.as_deref(),
            p.selected,
        ),
    ] {
        if value.and_then(Color::from_hex) != Some(expected) {
            return Err(DesignSystemError::InvalidContract(format!(
                "{} GPUI color {name} must match its semantic token",
                scheme.key()
            )));
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn legacy_exports_and_mismatched_alternates() {
        let mut json: serde_json::Value =
            serde_json::from_str(include_str!("../assets/tokens.json")).unwrap();
        let object = json.as_object_mut().unwrap();
        object.remove("alternate_theme");
        object.remove("direction");
        let load = |doc: &serde_json::Value| {
            DesignSystemBundle::from_json(&doc.to_string(), BrandAssets::bundled())
        };
        let old = load(&json).unwrap();
        assert_eq!(old.source().direction, ThemeDirection::Application);
        assert!(old.alternate.is_none());

        json["alternate_theme"] = json.clone();
        assert!(load(&json).is_err());
        json["alternate_theme"]["direction"] = "marketing".into();
        json["alternate_theme"]["revision"] = "mismatched".into();
        assert!(load(&json).is_err());
    }
}
