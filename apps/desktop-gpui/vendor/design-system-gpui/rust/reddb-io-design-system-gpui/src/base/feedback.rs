use super::Tone;
use crate::{Appearance, SeriesRole, TextRole, specs::badge as badge_spec, tokens::FeedbackColors, TypeRole as _};
use gpui::{
    App, ElementId, FontWeight, InteractiveElement as _, IntoElement, ParentElement as _,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, prelude::FluentBuilder as _, px,
    transparent_black,
};
use gpui_kit as gpui;

pub(crate) fn colors(appearance: &Appearance, tone: Tone) -> FeedbackColors {
    let palette = appearance.palette();
    let measurements = appearance.system.tokens.measure_colors(appearance.scheme());
    let neutral = FeedbackColors {
        fill: None,
        fill_active: None,
        on_fill: None,
        foreground: palette.ink,
        surface: measurements.muted_surface,
        border: measurements.muted_surface,
    };
    if let Some(feedback) = &palette.feedback {
        return match tone {
            Tone::Neutral => neutral,
            Tone::Info => feedback.info,
            Tone::Success => feedback.success,
            Tone::Warning => feedback.warning,
            Tone::Danger => feedback.danger,
        };
    }
    // Custom token documents from before feedback projection still load.
    let (foreground, surface) = match tone {
        Tone::Neutral => return neutral,
        Tone::Info => (measurements.info, palette.canvas),
        Tone::Success => (palette.success, palette.success_surface),
        Tone::Warning => (measurements.warning, palette.canvas),
        Tone::Danger => (palette.danger, palette.danger_surface),
    };
    FeedbackColors {
        fill: None,
        fill_active: None,
        on_fill: None,
        foreground,
        surface,
        border: palette.border,
    }
}

/// A styled feedback message. Danger is an alert; other tones are status updates.
#[derive(IntoElement)]
pub struct Alert {
    appearance: Appearance,
    id: ElementId,
    message: SharedString,
    title: Option<SharedString>,
    tone: Tone,
}

impl Alert {
    /// Creates a neutral message whose visible text also names it for assistive technology.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        message: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            message: message.into(),
            title: None,
            tone: Tone::Neutral,
        }
    }

    /// Adds a visible heading and uses the message as its accessible description.
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    /// Sets the semantic tone and its announcement role.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

impl RenderOnce for Alert {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let colors = colors(appearance, self.tone);
        let border = if matches!(self.tone, Tone::Neutral) {
            transparent_black()
        } else {
            colors.border.gpui()
        };
        appearance
            .text(TextRole::Body)
            .font_family(appearance.sans_family())
            .id(self.id)
            .test_support()
            .role(if matches!(self.tone, Tone::Danger) {
                Role::Alert
            } else {
                Role::Status
            })
            .aria_label(self.title.clone().unwrap_or_else(|| self.message.clone()))
            .flex()
            .flex_col()
            .gap(px(appearance
                .system
                .tokens
                .choice_spacing(appearance.density())
                .gap))
            .px(appearance.spatial().inset_md())
            .py(appearance.control_inset())
            .rounded(appearance.radius())
            .border_1()
            .border_color(border)
            .bg(colors.surface.gpui())
            .text_color(colors.foreground.gpui())
            .when_some(self.title, |root, title| {
                root.aria_description(self.message.clone())
                    .child(div().font_weight(FontWeight::MEDIUM).child(title))
            })
            .child(self.message)
    }
}

/// The emphasis of a Badge, independent of its semantic tone.
#[derive(Clone, Copy, Default)]
pub enum BadgeVariant {
    /// Tone ink on a tinted surface.
    #[default]
    Tinted,
    /// Inverse text on the tone's fill.
    Filled,
    /// Tone ink and border on the containing surface.
    Outline,
}

/// A Badge's size, relative to Density: `Sm` is the everyday chip, `Xs` a
/// dense inline tag (an HTTP method in a request list), `Md` and `Lg` sit
/// beside controls of the same size. The shared Spec owns their geometry.
pub type BadgeSize = badge_spec::Size;

/// A compact, non-interactive text chip with RedDB feedback roles.
#[derive(IntoElement)]
pub struct Badge {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    tone: Tone,
    variant: BadgeVariant,
    size: BadgeSize,
    series: Option<SeriesRole>,
}

impl Badge {
    /// Creates a neutral, tinted badge with a visible and accessible label.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            tone: Tone::Neutral,
            variant: BadgeVariant::Tinted,
            size: BadgeSize::Sm,
            series: None,
        }
    }

    /// Sets the size: `Xs`, `Sm` (default), `Md` or `Lg`.
    pub fn size(mut self, size: BadgeSize) -> Self {
        self.size = size;
        self
    }

    /// Draws the badge in a categorical series colour instead of its tone's,
    /// for a badge that names a kind (an HTTP method) rather than a status.
    pub fn series(mut self, series: SeriesRole) -> Self {
        self.series = Some(series);
        self
    }

    /// Sets what the message means.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    /// Sets how strongly the badge is drawn.
    pub fn variant(mut self, variant: BadgeVariant) -> Self {
        self.variant = variant;
        self
    }
}

impl RenderOnce for Badge {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let palette = appearance.palette();
        let colors = colors(appearance, self.tone);
        let foreground = colors.foreground.gpui();
        let transparent = transparent_black();
        let (surface, ink, border) = match (self.series, self.variant) {
            (Some(series), variant) => {
                let hue = appearance.series_color(series).gpui();
                match variant {
                    BadgeVariant::Tinted => {
                        let mut tint = hue;
                        tint.a *= 0.15;
                        (tint, hue, transparent)
                    }
                    BadgeVariant::Filled => (hue, palette.canvas.gpui(), transparent),
                    BadgeVariant::Outline => (transparent, hue, hue),
                }
            }
            (None, BadgeVariant::Tinted) => (colors.surface.gpui(), foreground, transparent),
            (None, BadgeVariant::Filled) => {
                let on_fill = if matches!(self.tone, Tone::Neutral) {
                    palette.canvas
                } else {
                    palette
                        .feedback
                        .as_ref()
                        .map_or(palette.canvas, |feedback| feedback.on_fill)
                };
                (foreground, on_fill.gpui(), transparent)
            }
            (None, BadgeVariant::Outline) => (transparent, foreground, colors.border.gpui()),
        };
        // The Spec owns the row, the edge, the radius, the type role and every
        // size's height and inline padding, the same as the web recipe.
        let slots = badge_spec::resolve(badge_spec::Props { size: self.size });
        let role = match self.size {
            BadgeSize::Md | BadgeSize::Lg => appearance.label_role(),
            BadgeSize::Sm | BadgeSize::Xs => TextRole::Caption,
        };
        slots
            .root
            .apply(div(), appearance)
            .id(self.id)
            .test_support()
            .role(Role::Label)
            .aria_label(self.label.clone())
            .flex_none()
            .border_color(border)
            .bg(surface)
            .text_color(ink)
            .font_family(appearance.sans_family())
            .type_role_tight(appearance, role)
            .font_weight(FontWeight::MEDIUM)
            .whitespace_nowrap()
            .child(self.label)
    }
}
