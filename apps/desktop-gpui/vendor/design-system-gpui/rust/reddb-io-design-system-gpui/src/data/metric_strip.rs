use crate::Appearance;
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement, IntoElement, ParentElement, Pixels, RenderOnce,
    Role, SharedString, StatefulInteractiveElement, Styled, TestSupportExt, Window, div,
};

/// A wrapping row of equal-width metric cells. A card and its actions may share a cell.
#[derive(IntoElement)]
pub struct MetricStrip {
    id: ElementId,
    label: SharedString,
    gap: Pixels,
    basis: Pixels,
    children: crate::Children,
}
impl MetricStrip {
    pub fn new(a: &Appearance, id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            gap: a.spatial().gap_md(),
            basis: a.spatial().control_height_md() * 7.,
            children: crate::Children::new(),
        }
    }
    /// Preferred minimum cell width before wrapping. A single cell fits a narrower viewport.
    pub fn cell_width(mut self, width: Pixels) -> Self {
        self.basis = width.max(gpui_kit::px(1.));
        self
    }
}
impl ParentElement for MetricStrip {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}
impl RenderOnce for MetricStrip {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div()
            .id(self.id)
            .test_support()
            .role(Role::Group)
            .aria_label(self.label)
            .w_full()
            .min_w_0()
            .flex()
            .flex_wrap()
            .items_stretch()
            .gap(self.gap)
            .children(self.children.into_iter().enumerate().map(|(i, card)| {
                div()
                    .id(("metric-cell", i))
                    .test_support()
                    .flex()
                    .flex_col()
                    .flex_grow(1.)
                    .flex_basis(self.basis)
                    .min_w_0()
                    .max_w_full()
                    .child(card)
            }))
    }
}
