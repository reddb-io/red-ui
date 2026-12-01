use crate::{Appearance, TextRole};
use gpui::{
    App, ElementId, InteractiveElement as _, IntoElement, Keystroke, ParentElement as _,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, component::kbd::Kbd as KitKbd, div, px, relative,
};
use gpui_kit as gpui;

/// The typographic size of a key cap, independent of Density.
#[derive(Clone, Copy, Default)]
pub enum KbdSize {
    Small,
    #[default]
    Medium,
}

/// A read-only keyboard shortcut with a platform-formatted key cap.
#[derive(IntoElement)]
pub struct Kbd {
    appearance: Appearance,
    id: ElementId,
    stroke: Keystroke,
    label: Option<SharedString>,
    size: KbdSize,
}

impl Kbd {
    /// Shows the same keystroke that an application uses for its key binding.
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, stroke: Keystroke) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            stroke,
            label: None,
            size: KbdSize::default(),
        }
    }

    /// Supplies a localized spoken description of the shortcut.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the key cap size.
    pub fn size(mut self, size: KbdSize) -> Self {
        self.size = size;
        self
    }
}

impl RenderOnce for Kbd {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let typography = appearance.system.tokens.typography();
        let (height, inset) = match self.size {
            KbdSize::Small => (px(16.), px(4.)),
            KbdSize::Medium => (px(20.), px(6.)),
        };
        let text = SharedString::from(KitKbd::format(&self.stroke));
        div()
            .id(self.id)
            .test_support()
            .role(Role::Label)
            .aria_label(self.label.unwrap_or_else(|| text.clone()))
            .flex()
            .flex_shrink_0()
            .items_center()
            .justify_center()
            .h(height)
            .min_w(height)
            .px(inset)
            .border_1()
            .border_color(
                appearance
                    .system
                    .tokens
                    .measure_colors(appearance.scheme())
                    .muted_surface
                    .gpui(),
            )
            .rounded(
                typography
                    .choice_radius
                    .map_or_else(|| appearance.radius(), px),
            )
            .font_family(appearance.mono_family())
            .text_size(appearance.text_size(TextRole::Caption))
            .text_color(appearance.palette().ink.gpui())
            .line_height(relative(1.))
            .whitespace_nowrap()
            .child(text)
    }
}
