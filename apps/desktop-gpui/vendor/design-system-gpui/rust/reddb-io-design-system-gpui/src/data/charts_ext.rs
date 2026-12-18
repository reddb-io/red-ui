use crate::base::{Badge, Card, Text, Tone, feedback};
use super::charts_dense::column_bar;
use super::geometry::{ZeroScale, drawn, percent_text, share, span_on_track};
use crate::viz_core::{CompactUnit, format_compact_number};
use crate::{Appearance, ButtonStyle, TextRole};
use std::rc::Rc;
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Role, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    div, px, relative,
};

/// Single OHLC candle for `Candlestick`.
#[derive(Clone, Debug)]
pub struct Candle {
    pub label: SharedString,
    pub open: f64,
    pub high: f64,
    pub low: f64,
    pub close: f64,
}

/// OHLC financial candlestick chart using semantic success/danger tokens.
#[derive(IntoElement)]
pub struct Candlestick {
    appearance: Appearance,
    id: ElementId,
    title: Option<SharedString>,
    candles: Vec<Candle>,
}

impl Candlestick {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, candles: Vec<Candle>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: None,
            candles,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Candlestick {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let up = feedback::colors(a, Tone::Success);
        let down = feedback::colors(a, Tone::Danger);
        // The scale starts at the lowest price, so a candle sits where it traded.
        let floor = self
            .candles
            .iter()
            .map(|c| c.low)
            .filter(|low| low.is_finite())
            .fold(f64::INFINITY, f64::min);
        let scale = ZeroScale::new(self.candles.iter().map(|c| c.high - floor));

        let mut row = div()
            .id(self.id)
            .test_support()
            .role(Role::Image)
            .w_full()
            .h(px(140.))
            .flex()
            .flex_row()
            .items_end()
            .gap(s.gap_sm());
        for c in self.candles {
            let bullish = c.close >= c.open;
            let body = scale.between(c.open - floor, c.close - floor);
            let wick = scale.between(c.low - floor, c.high - floor);
            let color = if bullish { up.foreground } else { down.foreground };
            row = row.child(
                div()
                    .flex_1()
                    .flex()
                    .flex_col()
                    .items_center()
                    .gap(px(4.))
                    .child(
                        div()
                            .relative()
                            .w(px(12.))
                            .h(px(100.))
                            .child(
                                div()
                                    .absolute()
                                    .left(px(5.5))
                                    .w(px(1.))
                                    .top(relative(wick.start))
                                    .h(relative(wick.length))
                                    .bg(color.gpui()),
                            )
                            .child(
                                div()
                                    .absolute()
                                    .left_0()
                                    .w_full()
                                    .top(relative(body.start))
                                    .h(relative(body.length))
                                    .min_h(px(1.))
                                    .rounded(px(2.))
                                    .bg(color.gpui()),
                            ),
                    )
                    .child(Text::new(a, c.label).role(TextRole::Caption).muted(true)),
            );
        }
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        Card::new(a).child(col.child(row))
    }
}

/// Multi-series composite chart container pairing legend items and child series layers.
#[derive(IntoElement)]
pub struct CompositeChart {
    appearance: Appearance,
    title: Option<SharedString>,
    series: Vec<(SharedString, Tone)>,
    children: crate::Children,
}

impl CompositeChart {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            series: Vec::new(),
            children: crate::Children::new(),
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    pub fn series(mut self, name: impl Into<SharedString>, tone: Tone) -> Self {
        self.series.push((name.into(), tone));
        self
    }
}

impl ParentElement for CompositeChart {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for CompositeChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut legend = div().flex().flex_row().flex_wrap().gap(s.gap_sm());
        for (name, tone) in self.series {
            let c = feedback::colors(a, tone);
            legend = legend.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(px(4.))
                    .child(div().w(px(8.)).h(px(8.)).rounded_full().bg(c.foreground.gpui()))
                    .child(Text::new(a, name).role(TextRole::Caption).muted(true)),
            );
        }
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        col = col.child(legend).children(self.children);
        Card::new(a).child(col)
    }
}

/// Slice entry for `PieChart` and `DonutChart`.
#[derive(Clone, Debug)]
pub struct ChartSlice {
    pub label: SharedString,
    pub value: f64,
    pub tone: Tone,
}

struct SliceSelection {
    id: ElementId,
    category: Box<dyn Fn(&ChartSlice) -> SharedString>,
    selected: Option<String>,
    change: Rc<dyn Fn(Option<SharedString>, &mut Window, &mut App)>,
}

/// Proportional donut chart summary displaying total readout, proportional track, and slice legend.
#[derive(IntoElement)]
pub struct DonutChart {
    appearance: Appearance,
    title: Option<SharedString>,
    center_label: Option<SharedString>,
    slices: Vec<ChartSlice>,
    selection: Option<SliceSelection>,
}

impl DonutChart {
    pub fn new(appearance: &Appearance, slices: Vec<ChartSlice>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            center_label: None,
            slices,
            selection: None,
        }
    }

    /// Link the track and keyboard-accessible legend using stable slice keys.
    /// The owner applies the absolute selection with VizSyncState::set_category.
    pub fn linked(
        mut self,
        id: impl Into<ElementId>,
        state: &super::VizSyncState,
        category: impl Fn(&ChartSlice) -> SharedString + 'static,
        change: impl Fn(Option<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.selection = Some(SliceSelection {
            id: id.into(),
            category: Box::new(category),
            selected: state.selected_category.clone(),
            change: Rc::new(change),
        });
        self
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    pub fn center_label(mut self, label: impl Into<SharedString>) -> Self {
        self.center_label = Some(label.into());
        self
    }
}

impl RenderOnce for DonutChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let total: f64 = self.slices.iter().map(|sl| sl.value.max(0.0)).sum::<f64>().max(f64::EPSILON);

        let mut bar = div()
            .w_full()
            .h(px(12.))
            .rounded_full()
            .overflow_hidden()
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_row();
        let mut legend = div().w_full().flex().flex_col().gap(px(4.));
        for (i, sl) in self.slices.into_iter().enumerate() {
            let frac = (sl.value.max(0.0) / total) as f32;
            let c = feedback::colors(a, sl.tone);
            let segment = div().h_full().w(relative(frac)).bg(c.foreground.gpui());
            if let Some(link) = &self.selection {
                let key = (link.category)(&sl);
                let active = link.selected.as_deref() == Some(key.as_ref());
                let next = (!active).then_some(key);
                let change = link.change.clone();
                let target = next.clone();
                bar = bar.child(
                    segment
                        .id(("slice", i))
                        .cursor_pointer()
                        .on_click(move |_, w, cx| change(target.clone(), w, cx)),
                );
                let change = link.change.clone();
                legend = legend.child(
                    a.button(
                        ("slice-legend", i),
                        format!("{} · {:.1}%", sl.label, frac * 100.0),
                        ButtonStyle::Segment { selected: active },
                        None,
                    )
                    .toggled(active)
                    .on_click(move |_, w, cx| change(next.clone(), w, cx)),
                );
                continue;
            }
            bar = bar.child(segment);
            legend = legend.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .child(
                        div()
                            .flex()
                            .flex_row()
                            .items_center()
                            .gap(s.gap_sm())
                            .child(div().w(px(8.)).h(px(8.)).rounded_full().bg(c.foreground.gpui()))
                            .child(Text::new(a, sl.label).role(TextRole::Caption)),
                    )
                    .child(
                        Text::new(a, format!("{:.1}%", frac * 100.0))
                            .role(TextRole::Code)
                            .muted(true),
                    ),
            );
        }

        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        if let Some(center) = self.center_label {
            col = col.child(Text::new(a, center).role(TextRole::Title).medium(true));
        }
        let content = col.child(bar).child(legend);
        if let Some(link) = self.selection {
            Card::new(a).child(content.id(link.id).test_support().role(Role::Group))
        } else {
            Card::new(a).child(content)
        }
    }
}

/// Proportional pie chart breakdown matching `DonutChart` data model without inner total readout.
#[derive(IntoElement)]
pub struct PieChart {
    inner: DonutChart,
}

impl PieChart {
    pub fn new(appearance: &Appearance, slices: Vec<ChartSlice>) -> Self {
        Self {
            inner: DonutChart::new(appearance, slices),
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.inner = self.inner.title(title);
        self
    }

    /// Link the track and keyboard-accessible legend using stable slice keys.
    /// The owner applies the absolute selection with VizSyncState::set_category.
    pub fn linked(
        mut self,
        id: impl Into<ElementId>,
        state: &super::VizSyncState,
        category: impl Fn(&ChartSlice) -> SharedString + 'static,
        change: impl Fn(Option<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.inner = self.inner.linked(id, state, category, change);
        self
    }
}

impl RenderOnce for PieChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        self.inner
    }
}

/// Gantt schedule task bar spanning a normalized `[start_pct, end_pct]` window.
#[derive(Clone, Debug)]
pub struct GanttTask {
    pub label: SharedString,
    pub start_pct: f32,
    pub duration_pct: f32,
    pub tone: Tone,
}

/// Horizontal Gantt schedule chart.
#[derive(IntoElement)]
pub struct Gantt {
    appearance: Appearance,
    title: Option<SharedString>,
    tasks: Vec<GanttTask>,
}

impl Gantt {
    pub fn new(appearance: &Appearance, tasks: Vec<GanttTask>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            tasks,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Gantt {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        for t in self.tasks {
            let bar = span_on_track(t.start_pct.into(), t.duration_pct.into());
            let c = feedback::colors(a, t.tone);
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_md())
                    .child(div().w(px(120.)).flex_none().child(Text::new(a, t.label).role(TextRole::Caption)))
                    .child(
                        div()
                            .flex_1()
                            .h(px(14.))
                            .rounded(a.radius())
                            .bg(a.palette().sunken.gpui())
                            .flex()
                            .flex_row()
                            .child(div().w(relative(bar.start)))
                            .child(
                                div()
                                    .flex_none()
                                    .h_full()
                                    .w(relative(bar.length))
                                    .min_w(px(2.))
                                    .rounded(a.radius())
                                    .bg(c.foreground.gpui()),
                            ),
                    ),
            );
        }
        Card::new(a).child(col)
    }
}

/// Geographic region metric map displaying regional intensities and values.
#[derive(IntoElement)]
pub struct GeoMap {
    appearance: Appearance,
    title: Option<SharedString>,
    regions: Vec<(SharedString, SharedString, Tone)>,
}

impl GeoMap {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            regions: Vec::new(),
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    pub fn region(
        mut self,
        name: impl Into<SharedString>,
        value: impl Into<SharedString>,
        tone: Tone,
    ) -> Self {
        self.regions.push((name.into(), value.into(), tone));
        self
    }
}

impl RenderOnce for GeoMap {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut grid = div().w_full().flex().flex_row().flex_wrap().gap(s.gap_sm());
        for (name, val, tone) in self.regions {
            let c = feedback::colors(a, tone);
            grid = grid.child(
                div()
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .rounded(a.radius())
                    .border_1()
                    .border_color(c.border.gpui())
                    .bg(c.surface.gpui())
                    .flex()
                    .flex_col()
                    .gap(px(2.))
                    .child(Text::new(a, name).role(TextRole::Caption).medium(true))
                    .child(Text::new(a, val).role(TextRole::Code)),
            );
        }
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        Card::new(a).child(col.child(grid))
    }
}

/// 2D intensity heatmap grid normalized over `[0.0, 1.0]`.
#[derive(IntoElement)]
pub struct Heatmap {
    appearance: Appearance,
    title: Option<SharedString>,
    rows: Vec<Vec<f32>>,
}

impl Heatmap {
    pub fn new(appearance: &Appearance, rows: Vec<Vec<f32>>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            rows,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Heatmap {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        for row_vals in self.rows {
            let mut r = div().w_full().flex().flex_row().gap(px(4.));
            for v in row_vals {
                let norm = v.clamp(0.0, 1.0);
                let bg = if norm >= 0.75 {
                    p.primary
                } else if norm >= 0.4 {
                    p.border
                } else {
                    p.sunken
                };
                r = r.child(div().flex_1().h(px(18.)).rounded(px(3.)).bg(bg.gpui()));
            }
            col = col.child(r);
        }
        Card::new(a).child(div().w_full().flex().flex_col().gap(s.gap_sm()).child(col))
    }
}

/// Labeled row × column intensity matrix heatmap.
#[derive(IntoElement)]
pub struct MatrixHeatmap {
    appearance: Appearance,
    title: Option<SharedString>,
    row_labels: Vec<SharedString>,
    values: Vec<Vec<f32>>,
}

impl MatrixHeatmap {
    pub fn new(
        appearance: &Appearance,
        row_labels: Vec<SharedString>,
        values: Vec<Vec<f32>>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            row_labels,
            values,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for MatrixHeatmap {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        for (label, row_vals) in self.row_labels.into_iter().zip(self.values.into_iter()) {
            let mut r = div()
                .w_full()
                .flex()
                .flex_row()
                .items_center()
                .gap(px(4.))
                .child(div().w(px(90.)).flex_none().child(Text::new(a, label).role(TextRole::Caption).muted(true)));
            for v in row_vals {
                let norm = v.clamp(0.0, 1.0);
                let bg = if norm >= 0.7 {
                    p.primary
                } else if norm >= 0.35 {
                    p.border
                } else {
                    p.sunken
                };
                r = r.child(div().flex_1().h(px(16.)).rounded(px(2.)).bg(bg.gpui()));
            }
            col = col.child(r);
        }
        Card::new(a).child(div().w_full().flex().flex_col().gap(s.gap_sm()).child(col))
    }
}

/// Compact metric headline paired with an inline bar trend chart.
#[derive(IntoElement)]
pub struct MetricChart {
    appearance: Appearance,
    label: SharedString,
    value: SharedString,
    samples: Vec<f64>,
}

impl MetricChart {
    pub fn new(
        appearance: &Appearance,
        label: impl Into<SharedString>,
        value: impl Into<SharedString>,
        samples: Vec<f64>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            label: label.into(),
            value: value.into(),
            samples,
        }
    }
}

impl RenderOnce for MetricChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let scale = ZeroScale::new(self.samples.iter().copied());
        let mut bars = div()
            .w_full()
            .h(px(56.))
            .flex()
            .flex_row()
            .gap(px(3.));
        for sample in self.samples {
            bars = bars.child(column_bar(&scale, sample, a.palette().primary.gpui(), 2.));
        }
        Card::new(a)
            .child(Text::new(a, self.label).role(TextRole::Caption).muted(true))
            .child(Text::new(a, self.value).role(TextRole::Title).medium(true))
            .child(div().pt(s.gap_sm()).child(bars))
    }
}

/// Actual vs projected forecast chart highlighting the forecast horizon.
#[derive(IntoElement)]
pub struct ProjectionChart {
    appearance: Appearance,
    title: SharedString,
    actual: Vec<f64>,
    projected: Vec<f64>,
}

impl ProjectionChart {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        actual: Vec<f64>,
        projected: Vec<f64>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            actual,
            projected,
        }
    }
}

impl RenderOnce for ProjectionChart {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let scale = ZeroScale::new(self.actual.iter().chain(self.projected.iter()).copied());
        let mut bars = div()
            .w_full()
            .h(px(80.))
            .flex()
            .flex_row()
            .gap(px(4.));
        for v in self.actual {
            bars = bars.child(column_bar(&scale, v, a.palette().primary.gpui(), 2.));
        }
        for v in self.projected {
            bars = bars.child(column_bar(&scale, v, a.palette().border.gpui(), 2.));
        }
        Card::new(a)
            .child(Text::new(a, self.title).role(TextRole::Heading).medium(true))
            .child(div().pt(s.gap_sm()).child(bars))
    }
}

/// 2×2 strategic quadrant matrix displaying labeled quadrants and counts.
#[derive(IntoElement)]
pub struct Quadrant {
    appearance: Appearance,
    title: Option<SharedString>,
    quadrants: [SharedString; 4],
}

impl Quadrant {
    pub fn new(appearance: &Appearance, quadrants: [SharedString; 4]) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            quadrants,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Quadrant {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let cell = |label: SharedString| {
            div()
                .flex_1()
                .min_h(px(64.))
                .p(s.inset_sm())
                .rounded(a.radius())
                .border_1()
                .border_color(a.palette().border.gpui())
                .bg(a.palette().sunken.gpui())
                .child(Text::new(a, label).role(TextRole::Caption).medium(true))
        };
        let [q0, q1, q2, q3] = self.quadrants;
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        col = col
            .child(div().w_full().flex().flex_row().gap(s.gap_sm()).child(cell(q0)).child(cell(q1)))
            .child(div().w_full().flex().flex_row().gap(s.gap_sm()).child(cell(q2)).child(cell(q3)));
        Card::new(a).child(col)
    }
}

/// Multi-axis radar profile breakdown normalized to `[0.0, 1.0]`.
#[derive(IntoElement)]
pub struct Radar {
    appearance: Appearance,
    title: Option<SharedString>,
    axes: Vec<(SharedString, f32)>,
}

impl Radar {
    pub fn new(appearance: &Appearance, axes: Vec<(SharedString, f32)>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            axes,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Radar {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        for (axis, score) in self.axes {
            let pct = score.clamp(0.0, 1.0);
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(div().w(px(96.)).flex_none().child(Text::new(a, axis).role(TextRole::Caption)))
                    .child(
                        div()
                            .flex_1()
                            .h(px(8.))
                            .rounded_full()
                            .bg(a.palette().sunken.gpui())
                            .child(div().h_full().w(relative(pct)).rounded_full().bg(a.palette().primary.gpui())),
                    )
                    .child(Text::new(a, format!("{:.0}%", pct * 100.0)).role(TextRole::Code).muted(true)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Source → target Sankey flow bands.
#[derive(IntoElement)]
pub struct Sankey {
    appearance: Appearance,
    title: Option<SharedString>,
    flows: Vec<(SharedString, SharedString, f64)>,
}

impl Sankey {
    pub fn new(appearance: &Appearance, flows: Vec<(SharedString, SharedString, f64)>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            flows,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Sankey {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let max_v = self
            .flows
            .iter()
            .map(|(_, _, v)| *v)
            .fold(0.0_f64, f64::max)
            .max(f64::EPSILON);
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        for (src, dst, v) in self.flows {
            let frac = (v.max(0.0) / max_v) as f32;
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(Text::new(a, src).role(TextRole::Caption).medium(true))
                    .child(
                        div()
                            .flex_1()
                            .h(px(10.))
                            .rounded_full()
                            .bg(a.palette().sunken.gpui())
                            .child(div().h_full().w(relative(frac)).rounded_full().bg(a.palette().primary.gpui())),
                    )
                    .child(Text::new(a, dst).role(TextRole::Caption).medium(true))
                    .child(
                        Text::new(a, format_compact_number(v, CompactUnit::Number))
                            .role(TextRole::Code)
                            .muted(true),
                    ),
            );
        }
        Card::new(a).child(col)
    }
}

/// X/Y scatter plot summary card.
#[derive(IntoElement)]
pub struct Scatter {
    appearance: Appearance,
    title: Option<SharedString>,
    points: Vec<(f64, f64)>,
}

impl Scatter {
    pub fn new(appearance: &Appearance, points: Vec<(f64, f64)>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            points,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Scatter {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let count = self.points.len();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        col = col.child(
            div()
                .w_full()
                .h(px(96.))
                .p(s.inset_sm())
                .rounded(a.radius())
                .border_1()
                .border_color(a.palette().border.gpui())
                .bg(a.palette().sunken.gpui())
                .flex()
                .items_end()
                .justify_between()
                .child(Badge::new(a, "scatter-count", format!("{count} points"))),
        );
        Card::new(a).child(col)
    }
}

/// Proportional nested treemap area tiles.
#[derive(IntoElement)]
pub struct Treemap {
    appearance: Appearance,
    title: Option<SharedString>,
    nodes: Vec<(SharedString, f64, Tone)>,
}

impl Treemap {
    pub fn new(appearance: &Appearance, nodes: Vec<(SharedString, f64, Tone)>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            nodes,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Treemap {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let total: f64 = self.nodes.iter().map(|(_, v, _)| v.max(0.0)).sum::<f64>().max(f64::EPSILON);
        let mut row = div().w_full().h(px(88.)).flex().flex_row().gap(px(4.));
        // A tile too narrow for its text is named in the line below the map.
        let mut narrow: Vec<String> = Vec::new();
        for (label, v, tone) in self.nodes {
            let part = share(v.max(0.0), total);
            let c = feedback::colors(a, tone);
            let mut tile = div()
                .w(relative(drawn(part)))
                .min_w(px(2.))
                .h_full()
                .overflow_hidden()
                .rounded(a.radius())
                .border_1()
                .border_color(c.border.gpui())
                .bg(c.surface.gpui());
            if part >= 0.08 {
                tile = tile
                    .p(s.inset_sm())
                    .flex()
                    .flex_col()
                    .justify_between()
                    .child(Text::new(a, label).role(TextRole::Caption).medium(true))
                    .child(Text::new(a, percent_text(part)).role(TextRole::Code));
            } else {
                narrow.push(format!("{label} {}", percent_text(part)));
            }
            row = row.child(tile);
        }
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        col = col.child(row);
        if !narrow.is_empty() {
            col = col.child(Text::new(a, narrow.join(" · ")).role(TextRole::Caption).muted(true));
        }
        Card::new(a).child(col)
    }
}

/// Cumulative waterfall chart. Each step is a change that starts where the
/// previous one ended, and its readout pairs the change with the balance.
#[derive(IntoElement)]
pub struct Waterfall {
    appearance: Appearance,
    title: Option<SharedString>,
    steps: Vec<(SharedString, f64)>,
}

impl Waterfall {
    pub fn new(appearance: &Appearance, steps: Vec<(SharedString, f64)>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            steps,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for Waterfall {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut balance = 0.0;
        let steps: Vec<(SharedString, f64, f64, f64, String)> = self
            .steps
            .into_iter()
            .map(|(label, delta)| {
                let from = balance;
                if delta.is_finite() {
                    balance += delta;
                }
                let sign = if delta > 0.0 { "+" } else { "" };
                let [change, total] = [delta, balance].map(|v| format_compact_number(v, CompactUnit::Number));
                (label, delta, from, balance, format!("{sign}{change} → {total}"))
            })
            .collect();
        let scale = ZeroScale::new(steps.iter().map(|(_, _, _, to, _)| *to));
        // One readout column, so every track has the same length. A code glyph is 0.6 em wide.
        let widest = steps.iter().map(|(.., readout)| readout.chars().count()).max().unwrap_or(0);
        let readout_width = a.text_size(TextRole::Code) * (widest as f32 * 0.6 + 0.5);
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        for (label, delta, from, to, readout) in steps {
            let tone = if delta >= 0.0 { Tone::Success } else { Tone::Danger };
            let c = feedback::colors(a, tone);
            let bar = scale.across(from, to);
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(div().w(px(110.)).flex_none().child(Text::new(a, label).role(TextRole::Caption)))
                    .child(
                        div()
                            .flex_1()
                            .h(px(12.))
                            .rounded(a.radius())
                            .bg(a.palette().sunken.gpui())
                            .relative()
                            .child(
                                div()
                                    .absolute()
                                    .top_0()
                                    .h_full()
                                    .left(relative(bar.start))
                                    .w(relative(bar.length))
                                    .min_w(px(1.))
                                    .rounded(a.radius())
                                    .bg(c.foreground.gpui()),
                            ),
                    )
                    .child(
                        div()
                            .flex_none()
                            .w(readout_width)
                            .text_right()
                            .child(Text::new(a, readout).role(TextRole::Code)),
                    ),
            );
        }
        Card::new(a).child(col)
    }
}
