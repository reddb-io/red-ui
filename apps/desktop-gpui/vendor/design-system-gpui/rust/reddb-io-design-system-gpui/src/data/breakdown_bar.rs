use crate::{Appearance, ButtonStyle, SeriesRole, TextRole};
use gpui_kit::{
    App, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce, Role, SharedString,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div, relative,
};
use std::{collections::HashSet, rc::Rc};

/// A contribution identified independently of its position in the legend.
pub struct BreakdownItem {
    id: SharedString,
    label: SharedString,
    value: f64,
    series: Option<SeriesRole>,
}
impl BreakdownItem {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>, value: f64) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            value,
            series: None,
        }
    }
    pub fn series(mut self, series: SeriesRole) -> Self {
        self.series = Some(series);
        self
    }
}
type Select = Rc<dyn Fn(Option<SharedString>, &mut Window, &mut App)>;
/// Part-to-whole chart with a wrapping legend. Selection never changes the denominator.
#[derive(IntoElement)]
pub struct BreakdownBar {
    a: Appearance,
    id: ElementId,
    label: SharedString,
    items: Vec<BreakdownItem>,
    selected: Option<SharedString>,
    select: Option<Select>,
    format: Rc<dyn Fn(f64) -> String>,
}
impl BreakdownBar {
    /// Rejects duplicate IDs and negative or non-finite contributions.
    pub fn new(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        items: Vec<BreakdownItem>,
    ) -> Result<Self, &'static str> {
        let mut ids = HashSet::new();
        for item in &items {
            if !ids.insert(&item.id) {
                return Err("duplicate breakdown item ID");
            }
            if !item.value.is_finite() || item.value < 0. {
                return Err("expected finite non-negative contributions");
            }
        }
        Ok(Self {
            a: a.clone(),
            id: id.into(),
            label: label.into(),
            items,
            selected: None,
            select: None,
            format: Rc::new(super::plot::number),
        })
    }
    pub fn selection(
        mut self,
        selected: Option<SharedString>,
        on_select: impl Fn(Option<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.selected = selected;
        self.select = Some(Rc::new(on_select));
        self
    }
    pub fn format(mut self, format: impl Fn(f64) -> String + 'static) -> Self {
        self.format = Rc::new(format);
        self
    }
}
impl RenderOnce for BreakdownBar {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.a;
        let mut bar = div()
            .flex()
            .w_full()
            .h(a.text_line_height(TextRole::Caption))
            .rounded(a.radius())
            .overflow_hidden()
            .bg(a.palette().sunken.gpui());
        let mut legend = div().flex().flex_wrap().gap(a.spatial().gap_md());
        let max = self.items.iter().map(|item| item.value).fold(0., f64::max);
        let sum = if max > 0. {
            self.items.iter().map(|i| i.value / max).sum::<f64>()
        } else {
            0.
        };
        for (i, item) in self.items.into_iter().enumerate() {
            let color = a
                .series_color(
                    item.series
                        .unwrap_or(SeriesRole::CATEGORICAL[i % SeriesRole::CATEGORICAL.len()]),
                )
                .gpui();
            let label = format!("{} · {}", item.label, (self.format)(item.value));
            if item.value > 0. {
                bar = bar.child(
                    div()
                        .w(relative((item.value / max / sum) as f32))
                        .h_full()
                        .bg(color),
                );
            }
            let mut key = div()
                .flex()
                .items_center()
                .gap(a.spatial().gap_md())
                .child(div().size(a.spatial().gap_md()).rounded_full().bg(color));
            if let Some(select) = self.select.clone() {
                let active = self.selected.as_ref() == Some(&item.id);
                key = key.child(
                    a.button(
                        ("group", i),
                        label,
                        ButtonStyle::Segment { selected: active },
                        None,
                    )
                    .on_click(move |_, w, cx| select((!active).then(|| item.id.clone()), w, cx)),
                );
            } else {
                key = key.child(a.text(TextRole::Caption).child(label));
            }
            legend = legend.child(key);
        }
        div()
            .id(self.id)
            .test_support()
            .role(Role::Group)
            .aria_label(self.label.clone())
            .flex()
            .flex_col()
            .min_w_0()
            .gap(a.spatial().gap_md())
            .child(a.text(TextRole::Body).child(self.label))
            .child(bar)
            .child(legend)
    }
}
