use super::Measure;
use crate::{Appearance, Surface};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Styled as _, TestSupportExt as _, Window, div, px,
};

/// Width-constrained centered layout container.
#[derive(IntoElement)]
pub struct Container {
    appearance: Appearance,
    size: Measure,
    children: crate::Children,
}

impl Container {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            size: Measure::Content,
            children: crate::Children::new(),
        }
    }

    pub fn size(mut self, size: Measure) -> Self {
        self.size = size;
        self
    }
}

impl ParentElement for Container {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Container {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let mut inner = div()
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .px(self.appearance.spatial().inset_md())
            .children(self.children);
        if let Some(max_w) = self.size.max_width() {
            inner = inner.max_w(max_w);
        }
        div().w_full().flex().justify_center().child(inner)
    }
}

/// Ratio-preserving frame for media, charts, or slides.
#[derive(IntoElement)]
pub struct AspectRatio {
    ratio: f32,
    width: Option<f32>,
    children: crate::Children,
}

impl AspectRatio {
    pub fn new(ratio: f32) -> Self {
        Self {
            ratio: if ratio.is_finite() && ratio > 0. { ratio } else { 16. / 9. },
            width: None,
            children: crate::Children::new(),
        }
    }

    pub fn width(mut self, width: f32) -> Self {
        if width.is_finite() && width > 0. {
            self.width = Some(width);
        }
        self
    }
}

impl ParentElement for AspectRatio {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for AspectRatio {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let mut frame = div().relative().overflow_hidden().min_w_0();
        if let Some(w) = self.width {
            frame = frame.w(px(w)).h(px(w / self.ratio));
        } else {
            frame = frame.w_full().aspect_ratio(self.ratio);
        }
        frame.children(self.children)
    }
}

/// Multi-column wrapping grid list spaced by Density layout gaps.
#[derive(IntoElement)]
pub struct GridList {
    appearance: Appearance,
    columns: usize,
    children: crate::Children,
}

impl GridList {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            columns: 2,
            children: crate::Children::new(),
        }
    }

    pub fn columns(mut self, columns: usize) -> Self {
        self.columns = columns.max(1);
        self
    }
}

impl ParentElement for GridList {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for GridList {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let gap = self.appearance.spatial().layout_gap_sm();
        let mut rows = div().w_full().min_w_0().flex().flex_col().gap(gap);
        let mut iter = self.children.into_iter().peekable();
        while iter.peek().is_some() {
            let mut row = div().w_full().min_w_0().flex().flex_row().gap(gap);
            for _ in 0..self.columns {
                if let Some(item) = iter.next() {
                    row = row.child(div().flex_1().min_w_0().child(item));
                } else {
                    row = row.child(div().flex_1().min_w_0());
                }
            }
            rows = rows.child(row);
        }
        rows
    }
}

/// Vertical list with Density rhythm and optional row dividers.
#[derive(IntoElement)]
pub struct List {
    appearance: Appearance,
    id: Option<ElementId>,
    divided: bool,
    children: crate::Children,
}

impl List {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            id: None,
            divided: false,
            children: crate::Children::new(),
        }
    }

    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = Some(id.into());
        self
    }

    pub fn divided(mut self, divided: bool) -> Self {
        self.divided = divided;
        self
    }
}

impl ParentElement for List {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for List {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let border = a.palette().border.gpui();
        let mut list = div().w_full().min_w_0().flex().flex_col();
        if self.divided {
            for (index, item) in self.children.into_iter().enumerate() {
                let mut row = div().w_full().min_w_0().py(s.gap_sm());
                if index > 0 {
                    row = row.border_t_1().border_color(border);
                }
                list = list.child(row.child(item));
            }
        } else {
            list = list.gap(s.gap_sm()).children(self.children);
        }
        if let Some(id) = self.id {
            list.id(id).test_support().into_any_element()
        } else {
            list.into_any_element()
        }
    }
}

/// Bounded raised surface wrapping a `List` with rounded border.
#[derive(IntoElement)]
pub struct ListContainer {
    appearance: Appearance,
    children: crate::Children,
}

impl ListContainer {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.with_surface(Surface::Raised),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for ListContainer {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for ListContainer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        div()
            .w_full()
            .min_w_0()
            .overflow_hidden()
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.raised.gpui())
            .p(a.spatial().inset_sm())
            .flex()
            .flex_col()
            .gap(a.spatial().gap_sm())
            .children(self.children)
    }
}

/// Horizontal leading-media + flexible-body + optional trailing slot arrangement.
#[derive(IntoElement)]
pub struct MediaObject {
    appearance: Appearance,
    media: Option<AnyElement>,
    trailing: Option<AnyElement>,
    children: crate::Children,
}

impl MediaObject {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            media: None,
            trailing: None,
            children: crate::Children::new(),
        }
    }

    pub fn media(mut self, media: impl IntoElement) -> Self {
        self.media = Some(media.into_any_element());
        self
    }

    pub fn trailing(mut self, trailing: impl IntoElement) -> Self {
        self.trailing = Some(trailing.into_any_element());
        self
    }
}

impl ParentElement for MediaObject {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for MediaObject {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let s = self.appearance.spatial();
        let mut row = div()
            .w_full()
            .min_w_0()
            .flex()
            .flex_row()
            .items_start()
            .gap(s.gap_md());
        if let Some(media) = self.media {
            row = row.child(div().flex_none().child(media));
        }
        row = row.child(
            div()
                .flex_1()
                .min_w_0()
                .flex()
                .flex_col()
                .gap(s.gap_sm())
                .children(self.children),
        );
        if let Some(trailing) = self.trailing {
            row = row.child(div().flex_none().child(trailing));
        }
        row
    }
}
