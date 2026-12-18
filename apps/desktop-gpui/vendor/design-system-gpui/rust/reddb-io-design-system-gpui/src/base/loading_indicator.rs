use crate::{Appearance, TextRole, tokens::GlyphSpacing, TypeRole as _};
use gpui::{
    Animation, AnimationExt as _, App, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement as _, RenderOnce, Role, SharedString, StatefulInteractiveElement as _,
    Styled as _, TestSupportExt as _, Transformation, Window,
    component::{Icon, Sizable},
    div, percentage, px,
};
use gpui_kit as gpui;

/// Sizes for the loading indicator's text and spinner.
#[derive(Clone, Copy, Default)]
pub enum LoadingIndicatorSize {
    Small,
    #[default]
    Medium,
    Large,
}

/// An indeterminate loading status with a reduced-motion-aware native spinner.
#[derive(IntoElement)]
pub struct LoadingIndicator {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    label_hidden: bool,
    size: LoadingIndicatorSize,
}

impl LoadingIndicator {
    /// Creates a medium spinner with a visible and accessible loading message.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            label_hidden: false,
            size: LoadingIndicatorSize::default(),
        }
    }

    /// Keeps the accessible message while showing only the spinner.
    pub fn label_hidden(mut self, hidden: bool) -> Self {
        self.label_hidden = hidden;
        self
    }

    /// Sets the indicator size.
    pub fn size(mut self, size: LoadingIndicatorSize) -> Self {
        self.size = size;
        self
    }
}

impl Appearance {
    // The source token order is caption, label, body. Keep the fallback for
    // consumers pinned to a token document predating the glyph roles.
    fn paired_glyphs(&self) -> [GlyphSpacing; 3] {
        self.system.tokens.typography().loading_glyphs.unwrap_or([
            GlyphSpacing { size: 12., gap: 4. },
            GlyphSpacing { size: 16., gap: 8. },
            GlyphSpacing { size: 16., gap: 8. },
        ])
    }

    pub(crate) fn caption_glyph(&self) -> GlyphSpacing {
        self.paired_glyphs()[0]
    }

    pub(crate) fn label_glyph(&self) -> GlyphSpacing {
        if self.filter_controls { self.caption_glyph() } else { self.paired_glyphs()[1] }
    }
}

pub(super) fn spinner(a: &Appearance, size: gpui::Pixels, color: gpui::Hsla) -> gpui::AnyElement {
    // The same quarter arc and track as the web Button. Bundle it here so a
    // loading control never needs an HTTP fetch for the platform's icons.
    let icon = Icon::default()
        .path("reddb/icons/loader.svg")
        .with_size(size)
        .text_color(color);
    if a.motion() == crate::MotionLevel::Calm {
        icon.into_any_element()
    } else {
        icon.with_animation(
            "loader-spin",
            Animation::new(std::time::Duration::from_secs(1)).repeat(),
            |icon, delta| icon.transform(Transformation::rotate(percentage(delta))),
        )
        .into_any_element()
    }
}

impl RenderOnce for LoadingIndicator {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let tokens = &appearance.system.tokens;
        let (index, role) = match self.size {
            LoadingIndicatorSize::Small => (0, TextRole::Caption),
            LoadingIndicatorSize::Medium => (1, appearance.label_role()),
            LoadingIndicatorSize::Large => (2, TextRole::Body),
        };
        let GlyphSpacing { size, gap } = appearance.paired_glyphs()[index];
        let glyph_size = if self.label_hidden {
            tokens.loading_icons(appearance.density())[index]
        } else {
            size
        };
        let palette = appearance.palette();
        let color = tokens
            .measure_colors(appearance.scheme())
            .primary_text
            .unwrap_or(palette.primary);
        div()
            .id(self.id)
            .test_support()
            .role(Role::Status)
            .aria_label(self.label.clone())
            .flex()
            .flex_shrink_0()
            .items_center()
            .gap(px(gap))
            .font_family(appearance.sans_family())
            .type_role_tight(appearance, role)
            .font_weight(FontWeight::NORMAL)
            .text_color(palette.muted.gpui())
            .child(spinner(appearance, px(glyph_size), color.gpui()))
            .children((!self.label_hidden).then_some(self.label))
    }
}
