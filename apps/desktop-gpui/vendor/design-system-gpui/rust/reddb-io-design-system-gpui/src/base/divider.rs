use crate::Appearance;
use gpui::{
    App, ElementId, InteractiveElement as _, IntoElement, ParentElement as _, RenderOnce, Role,
    StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    accesskit::Orientation, component::separator::Separator, div, px,
};
use gpui_kit as gpui;

/// The direction of the separation rule.
#[derive(Clone, Copy, Default)]
pub enum DividerOrientation {
    #[default]
    Horizontal,
    Vertical,
}

/// A noninteractive separator with density-aware spacing.
#[derive(IntoElement)]
pub struct Divider {
    appearance: Appearance,
    id: ElementId,
    orientation: DividerOrientation,
}

impl Divider {
    /// Creates a horizontal separator.
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            orientation: DividerOrientation::default(),
        }
    }

    /// Sets the painted direction and the orientation exposed to assistive technology.
    pub fn orientation(mut self, orientation: DividerOrientation) -> Self {
        self.orientation = orientation;
        self
    }
}

impl RenderOnce for Divider {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let tokens = &appearance.system.tokens;
        let color = tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui();
        let gap = px(tokens.choice_spacing(appearance.density()).gap);
        let hairline = px(1.);
        let root = div()
            .id(self.id)
            .test_support()
            .role(Role::Splitter)
            .flex_shrink_0();
        let rule = match self.orientation {
            DividerOrientation::Horizontal => Separator::horizontal(),
            DividerOrientation::Vertical => Separator::vertical(),
        };
        let root = match self.orientation {
            DividerOrientation::Horizontal => root
                .aria_orientation(Orientation::Horizontal)
                .w_full()
                .h(hairline)
                .my(gap),
            DividerOrientation::Vertical => root
                .aria_orientation(Orientation::Vertical)
                .w(hairline)
                .self_stretch()
                .mx(gap),
        };
        root.relative()
            .child(rule.size_full().relative().color(color))
    }
}
