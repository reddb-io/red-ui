use crate::{Appearance, TextRole};
use gpui::{
    App, ElementId, FontWeight, ImageSource, InteractiveElement as _, IntoElement, ObjectFit,
    ParentElement as _, RenderOnce, Role, SharedString, StatefulInteractiveElement as _,
    Styled as _, StyledImage as _, TestSupportExt as _, Window,
    base::{Avatar as KitAvatar, AvatarFallback},
    div, img,
};
use gpui_kit as gpui;

/// Avatar diameters in the RedDB control size scale.
#[derive(Clone, Copy, Default)]
pub enum AvatarSize {
    Small,
    #[default]
    Medium,
    Large,
}

/// A named portrait with initials or other short text when the image is unavailable.
#[derive(IntoElement)]
pub struct Avatar {
    appearance: Appearance,
    id: ElementId,
    name: SharedString,
    fallback: SharedString,
    source: Option<ImageSource>,
    size: AvatarSize,
}

impl Avatar {
    /// Creates a medium avatar with the accessible name and visible fallback text.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        name: impl Into<SharedString>,
        fallback: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            name: name.into(),
            fallback: fallback.into(),
            source: None,
            size: AvatarSize::default(),
        }
    }

    /// Sets a GPUI image source. The fallback also covers pending and failed loads.
    pub fn source(mut self, source: impl Into<ImageSource>) -> Self {
        self.source = Some(source.into());
        self
    }

    /// Sets the avatar's density-aware diameter.
    pub fn size(mut self, size: AvatarSize) -> Self {
        self.size = size;
        self
    }
}

impl RenderOnce for Avatar {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let (small, large) = appearance
            .system
            .tokens
            .content_control_heights(appearance.density());
        let (extent, text) = match self.size {
            AvatarSize::Small => (small, appearance.text_size(TextRole::Caption)),
            AvatarSize::Medium => (appearance.spacing().row(), super::label_size(appearance)),
            AvatarSize::Large => (large, appearance.text_size(TextRole::Body)),
        };
        let fallback = move || {
            div()
                .id("fallback")
                .test_support()
                .size(extent)
                .flex()
                .items_center()
                .justify_center()
                .child(self.fallback.clone())
                .into_any_element()
        };
        let content = match self.source {
            Some(source) => img(source)
                .id("image")
                .size(extent)
                .rounded_full()
                .object_fit(ObjectFit::Cover)
                .with_loading(fallback.clone())
                .with_fallback(fallback)
                .into_any_element(),
            None => fallback(),
        };
        div()
            .id(self.id)
            .test_support()
            .role(Role::Image)
            .aria_label(self.name)
            .size(extent)
            .flex_shrink_0()
            .overflow_hidden()
            .rounded_full()
            .bg(appearance
                .system
                .tokens
                .measure_colors(appearance.scheme())
                .muted_surface
                .gpui())
            .font_family(appearance.sans_family())
            .text_size(text)
            .text_color(appearance.palette().ink.gpui())
            .font_weight(FontWeight::MEDIUM)
            .child(KitAvatar::new().fallback(AvatarFallback::new().child(content)))
    }
}
