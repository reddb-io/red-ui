use crate::{Appearance, TextRole};
use gpui::{
    App, ElementId, InteractiveElement as _, IntoElement, ParentElement as _, RenderOnce,
    Styled as _, TestSupportExt as _, Window, component::skeleton::Skeleton as KitSkeleton, div,
};
use gpui_kit as gpui;

/// Primitive shapes for composing a loading placeholder.
#[derive(Clone, Copy, Default)]
pub enum SkeletonShape {
    #[default]
    Text,
    Rectangle,
    Circle,
}

/// A decorative loading placeholder. Expose loading status on the surrounding view.
#[derive(IntoElement)]
pub struct Skeleton {
    appearance: Appearance,
    id: ElementId,
    shape: SkeletonShape,
    animated: bool,
}

impl Skeleton {
    /// Creates a placeholder for one line of text.
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            shape: SkeletonShape::default(),
            animated: true,
        }
    }

    /// Selects a primitive shape.
    pub fn shape(mut self, shape: SkeletonShape) -> Self {
        self.shape = shape;
        self
    }

    /// Enables pulsing when the platform allows motion.
    pub fn animated(mut self, animated: bool) -> Self {
        self.animated = animated;
        self
    }
}

impl RenderOnce for Skeleton {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance.for_app(cx);
        let tokens = &appearance.system.tokens;
        let color = tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui();
        let root = div()
            .id(self.id)
            .flex_shrink_0()
            .overflow_hidden()
            .test_support();
        let root = match self.shape {
            SkeletonShape::Text => root
                .w_full()
                .h(appearance.text_size(TextRole::Body))
                .rounded(appearance.radius()),
            SkeletonShape::Rectangle => root
                .w_full()
                .h(tokens.content_control_heights(appearance.density()).1)
                .rounded(appearance.radius()),
            SkeletonShape::Circle => root.size(tokens.skeleton_circle()).rounded_full(),
        };
        let fill = if self.animated && appearance.motion() != crate::MotionLevel::Calm {
            KitSkeleton::new().size_full().bg(color).into_any_element()
        } else {
            div().size_full().bg(color).into_any_element()
        };
        root.child(fill)
    }
}
