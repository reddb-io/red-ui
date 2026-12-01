use crate::{Appearance, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement as _, RenderOnce, Role, SharedString, StatefulInteractiveElement as _,
    Styled as _, TestSupportExt as _, Window, base::ElementExt as _, div,
    prelude::FluentBuilder as _, px,
};

/// Density-based gap between terms, details and consecutive items.
#[derive(Clone, Copy, Default)]
pub enum DescriptionListGap {
    Small,
    #[default]
    Medium,
    Large,
}

/// One term and its associated definition.
pub struct DescriptionListItem {
    id: ElementId,
    term: SharedString,
    detail: SharedString,
    content: Option<AnyElement>,
}

impl DescriptionListItem {
    /// Creates a text pair. The two parts have IDs `(id, "term")` and `(id, "detail")`.
    pub fn new(
        id: impl Into<ElementId>,
        term: impl Into<SharedString>,
        detail: impl Into<SharedString>,
    ) -> Self {
        Self {
            id: id.into(),
            term: term.into(),
            detail: detail.into(),
            content: None,
        }
    }

    /// Replaces the visible detail with a component, keeping the detail text as its accessible name.
    pub fn content(mut self, content: impl IntoElement) -> Self {
        self.content = Some(content.into_any_element());
        self
    }
}

/// A semantic list of term and detail pairs that responds to its own width.
#[derive(IntoElement)]
pub struct DescriptionList {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    items: Vec<DescriptionListItem>,
    gap: DescriptionListGap,
}

impl DescriptionList {
    /// Creates a named description list using medium spacing.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        items: impl IntoIterator<Item = DescriptionListItem>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            items: items.into_iter().collect(),
            gap: DescriptionListGap::Medium,
        }
    }

    /// Sets the gap tier independently of Density.
    pub fn gap(mut self, gap: DescriptionListGap) -> Self {
        self.gap = gap;
        self
    }
}

impl RenderOnce for DescriptionList {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let tokens = &appearance.system.tokens;
        let density = appearance.density();
        let gap = match self.gap {
            DescriptionListGap::Small => px(tokens.choice_spacing(density).gap),
            DescriptionListGap::Medium => appearance.spacing().gap(),
            DescriptionListGap::Large => tokens.trail_gap(density),
        };
        let palette = appearance.palette();
        let breakpoint = tokens.description_list_breakpoint();
        let layout = window.use_keyed_state((self.id.clone(), "columns"), cx, |_, _| false);
        let columns = *layout.read(cx);
        div()
            .id(self.id)
            .test_support()
            .role(Role::DescriptionList)
            .aria_label(self.label)
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(gap)
            .font_family(appearance.sans_family())
            .text_size(appearance.text_size(TextRole::Body))
            .on_prepaint(move |bounds, _, cx| {
                let wide = bounds.size.width >= breakpoint;
                if *layout.read(cx) != wide {
                    layout.update(cx, |columns, cx| {
                        *columns = wide;
                        cx.notify();
                    });
                }
            })
            .children(self.items.into_iter().map(|item| {
                let term = div()
                    .id((item.id.clone(), "term"))
                    .test_support()
                    .role(Role::Term)
                    .aria_label(item.term.clone())
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(palette.ink.gpui())
                    .min_w_0()
                    .child(item.term);
                let detail = div()
                    .id((item.id.clone(), "detail"))
                    .test_support()
                    .role(Role::Definition)
                    .aria_label(item.detail.clone())
                    .text_color(palette.muted.gpui())
                    .min_w_0()
                    .when(columns, |detail| detail.col_span(2))
                    .child(
                        item.content
                            .unwrap_or_else(|| item.detail.into_any_element()),
                    );
                div()
                    .id(item.id)
                    .role(Role::Group)
                    .min_w_0()
                    .grid()
                    .gap(gap)
                    .grid_cols(if columns { 3 } else { 1 })
                    .child(term)
                    .child(detail)
            }))
    }
}
