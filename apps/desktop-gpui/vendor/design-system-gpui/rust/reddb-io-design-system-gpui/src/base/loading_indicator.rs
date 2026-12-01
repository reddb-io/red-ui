use crate::{Appearance, TextRole, tokens::GlyphSpacing};
use gpui::{
    App, ElementId, InteractiveElement as _, IntoElement, ParentElement as _, RenderOnce, Role,
    SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    component::{Sizable, spinner::Spinner},
    div, px, relative,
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

impl RenderOnce for LoadingIndicator {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let tokens = &appearance.system.tokens;
        let (index, text_size) = match self.size {
            LoadingIndicatorSize::Small => (0, appearance.text_size(TextRole::Caption)),
            LoadingIndicatorSize::Medium => (1, super::label_size(appearance)),
            LoadingIndicatorSize::Large => (2, appearance.text_size(TextRole::Body)),
        };
        let glyphs = tokens.typography().loading_glyphs.unwrap_or([
            GlyphSpacing { size: 12., gap: 4. },
            GlyphSpacing { size: 16., gap: 8. },
            GlyphSpacing { size: 16., gap: 8. },
        ]);
        let GlyphSpacing { size, gap } = glyphs[index];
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
            .text_size(text_size)
            .text_color(palette.muted.gpui())
            .line_height(relative(1.2))
            .child(Spinner::new().with_size(px(glyph_size)).color(color.gpui()))
            .children((!self.label_hidden).then_some(self.label))
    }
}
