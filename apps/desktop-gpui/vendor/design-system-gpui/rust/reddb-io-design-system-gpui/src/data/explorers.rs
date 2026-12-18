use crate::base::{Badge, Card, StatusIndicator, Text, Tone, feedback};
use crate::{Appearance, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Role, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    div, px, relative,
};

/// Developer diagnostics drawer/panel with header tabs and child content.
#[derive(IntoElement)]
pub struct DeveloperPanel {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    children: crate::Children,
}

impl DeveloperPanel {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for DeveloperPanel {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for DeveloperPanel {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.title.clone())
            .w_full()
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_col()
            .child(
                div()
                    .w_full()
                    .px(s.inset_md())
                    .py(s.inset_sm())
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .bg(a.palette().raised.gpui())
                    .child(Text::new(a, self.title).role(TextRole::Heading).medium(true)),
            )
            .child(div().w_full().p(s.inset_md()).flex().flex_col().gap(s.gap_sm()).children(self.children))
    }
}

/// HTTP/RPC developer request inspector showing method, URL, status code, duration, and body.
#[derive(IntoElement)]
pub struct DeveloperRequestInspector {
    appearance: Appearance,
    id: ElementId,
    method: SharedString,
    url: SharedString,
    status: u16,
    duration_ms: u32,
    payload: Option<SharedString>,
}

impl DeveloperRequestInspector {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        method: impl Into<SharedString>,
        url: impl Into<SharedString>,
        status: u16,
        duration_ms: u32,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            method: method.into(),
            url: url.into(),
            status,
            duration_ms,
            payload: None,
        }
    }

    pub fn payload(mut self, payload: impl Into<SharedString>) -> Self {
        self.payload = Some(payload.into());
        self
    }
}

impl RenderOnce for DeveloperRequestInspector {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let tone = if self.status < 300 {
            Tone::Success
        } else if self.status < 500 {
            Tone::Warning
        } else {
            Tone::Danger
        };
        let mut col = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(
                        div()
                            .flex()
                            .flex_row()
                            .items_center()
                            .gap(s.gap_sm())
                            .child(Badge::new(a, (self.id.clone(), "method"), self.method))
                            .child(Text::new(a, self.url).role(TextRole::Code)),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_row()
                            .items_center()
                            .gap(s.gap_sm())
                            .child(Badge::new(a, (self.id, "status"), self.status.to_string()).tone(tone))
                            .child(Text::new(a, format!("{} ms", self.duration_ms)).role(TextRole::Code).muted(true)),
                    ),
            );
        if let Some(payload) = self.payload {
            col = col.child(
                div()
                    .w_full()
                    .p(s.inset_sm())
                    .rounded(a.radius())
                    .bg(a.palette().sunken.gpui())
                    .child(Text::new(a, payload).role(TextRole::Code)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Multi-file diff explorer listing modified paths with +/- counts.
#[derive(IntoElement)]
pub struct DiffExplorer {
    appearance: Appearance,
    files: Vec<(SharedString, usize, usize)>,
}

impl DiffExplorer {
    pub fn new(appearance: &Appearance, files: Vec<(SharedString, usize, usize)>) -> Self {
        Self {
            appearance: appearance.clone(),
            files,
        }
    }
}

impl RenderOnce for DiffExplorer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let add = feedback::colors(a, Tone::Success);
        let rem = feedback::colors(a, Tone::Danger);
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        for (path, added, removed) in self.files {
            col = col.child(
                div()
                    .w_full()
                    .py(px(3.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(Text::new(a, path).role(TextRole::Code))
                    .child(
                        div()
                            .flex()
                            .flex_row()
                            .gap(s.gap_sm())
                            .child(
                                a.text(TextRole::Code)
                                    .font_family(a.mono_family())
                                    .text_color(add.foreground.gpui())
                                    .child(format!("+{added}")),
                            )
                            .child(
                                a.text(TextRole::Code)
                                    .font_family(a.mono_family())
                                    .text_color(rem.foreground.gpui())
                                    .child(format!("-{removed}")),
                            ),
                    ),
            );
        }
        Card::new(a).child(col)
    }
}

/// Time-windowed event series explorer showing bucketed event counts.
#[derive(IntoElement)]
pub struct EventSeriesExplorer {
    appearance: Appearance,
    title: SharedString,
    buckets: Vec<(SharedString, usize)>,
}

impl EventSeriesExplorer {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        buckets: Vec<(SharedString, usize)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            buckets,
        }
    }
}

impl RenderOnce for EventSeriesExplorer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let max_c = self.buckets.iter().map(|(_, c)| *c).max().unwrap_or(1).max(1);
        let mut col = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(Text::new(a, self.title).role(TextRole::Heading).medium(true));
        for (label, count) in self.buckets {
            let frac = (count as f32) / (max_c as f32);
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(div().w(px(72.)).flex_none().child(Text::new(a, label).role(TextRole::Code).muted(true)))
                    .child(
                        div()
                            .flex_1()
                            .h(px(10.))
                            .rounded_full()
                            .bg(a.palette().sunken.gpui())
                            .child(div().h_full().w(relative(frac)).rounded_full().bg(a.palette().primary.gpui())),
                    )
                    .child(Text::new(a, count.to_string()).role(TextRole::Code)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Interactive graph explorer showing node/edge counts and selected node summary.
#[derive(IntoElement)]
pub struct GraphExplorer {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    node_count: usize,
    edge_count: usize,
    children: crate::Children,
}

impl GraphExplorer {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
        node_count: usize,
        edge_count: usize,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            node_count,
            edge_count,
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for GraphExplorer {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for GraphExplorer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        Card::new(a)
            .child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(Text::new(a, self.title).role(TextRole::Heading).medium(true))
                    .child(
                        div()
                            .flex()
                            .flex_row()
                            .gap(s.gap_sm())
                            .child(Badge::new(a, (self.id.clone(), "nodes"), format!("{} nodes", self.node_count)))
                            .child(Badge::new(a, (self.id, "edges"), format!("{} edges", self.edge_count))),
                    ),
            )
            .children(self.children)
    }
}

/// Searchable key-value store explorer displaying key, value, and optional TTL/type tag.
#[derive(IntoElement)]
pub struct KeyValueExplorer {
    appearance: Appearance,
    id: ElementId,
    entries: Vec<(SharedString, SharedString, Option<SharedString>)>,
}

impl KeyValueExplorer {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        entries: Vec<(SharedString, SharedString, Option<SharedString>)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            entries,
        }
    }
}

impl RenderOnce for KeyValueExplorer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        for (idx, (k, v, tag)) in self.entries.into_iter().enumerate() {
            let mut right = div()
                .flex()
                .flex_row()
                .items_center()
                .gap(s.gap_sm())
                .child(Text::new(a, v).role(TextRole::Code));
            if let Some(t) = tag {
                right = right.child(Badge::new(a, (self.id.clone(), SharedString::from(idx.to_string())), t));
            }
            col = col.child(
                div()
                    .w_full()
                    .py(px(4.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_md())
                    .child(Text::new(a, k).role(TextRole::Code).medium(true))
                    .child(right),
            );
        }
        Card::new(a).child(col)
    }
}

/// Multi-queue broker explorer summarizing depth, consumer lag, and health tone.
#[derive(IntoElement)]
pub struct QueueExplorer {
    appearance: Appearance,
    queues: Vec<(SharedString, usize, Tone)>,
}

impl QueueExplorer {
    pub fn new(appearance: &Appearance, queues: Vec<(SharedString, usize, Tone)>) -> Self {
        Self {
            appearance: appearance.clone(),
            queues,
        }
    }
}

impl RenderOnce for QueueExplorer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        for (name, depth, tone) in self.queues {
            col = col.child(
                div()
                    .w_full()
                    .py(px(4.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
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
                            .child(StatusIndicator::new(a, name.clone()).tone(tone))
                            .child(Text::new(a, name).role(TextRole::Code)),
                    )
                    .child(Text::new(a, format!("{depth} msgs")).role(TextRole::Code).muted(true)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Single queue message stream view showing message IDs, payload previews, and status.
#[derive(IntoElement)]
pub struct QueueView {
    appearance: Appearance,
    id: ElementId,
    queue_name: SharedString,
    messages: Vec<(SharedString, SharedString, Tone)>,
}

impl QueueView {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        queue_name: impl Into<SharedString>,
        messages: Vec<(SharedString, SharedString, Tone)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            queue_name: queue_name.into(),
            messages,
        }
    }
}

impl RenderOnce for QueueView {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(Text::new(a, self.queue_name).role(TextRole::Heading).medium(true));
        for (idx, (msg_id, preview, tone)) in self.messages.into_iter().enumerate() {
            col = col.child(
                div()
                    .w_full()
                    .p(s.inset_sm())
                    .rounded(a.radius())
                    .border_1()
                    .border_color(a.palette().border.gpui())
                    .bg(a.palette().sunken.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(Text::new(a, preview).role(TextRole::Code))
                    .child(Badge::new(a, (self.id.clone(), SharedString::from(idx.to_string())), msg_id).tone(tone)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Field-by-field before/after structured record diff table.
#[derive(IntoElement)]
pub struct RecordDiff {
    appearance: Appearance,
    changes: Vec<(SharedString, SharedString, SharedString)>,
}

impl RecordDiff {
    pub fn new(
        appearance: &Appearance,
        changes: Vec<(SharedString, SharedString, SharedString)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            changes,
        }
    }
}

impl RenderOnce for RecordDiff {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let rem = feedback::colors(a, Tone::Danger);
        let add = feedback::colors(a, Tone::Success);
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        for (field, before, after) in self.changes {
            col = col.child(
                div()
                    .w_full()
                    .py(px(4.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(Text::new(a, field).role(TextRole::Code).medium(true))
                    .child(
                        div()
                            .flex()
                            .flex_row()
                            .items_center()
                            .gap(s.gap_sm())
                            .child(
                                a.text(TextRole::Code)
                                    .font_family(a.mono_family())
                                    .text_color(rem.foreground.gpui())
                                    .child(before),
                            )
                            .child(Text::new(a, "→").role(TextRole::Caption).muted(true))
                            .child(
                                a.text(TextRole::Code)
                                    .font_family(a.mono_family())
                                    .text_color(add.foreground.gpui())
                                    .child(after),
                            ),
                    ),
            );
        }
        Card::new(a).child(col)
    }
}

/// Distribution and percentile statistics explorer (min, p50, p95, p99, max).
#[derive(IntoElement)]
pub struct StatsExplorer {
    appearance: Appearance,
    title: SharedString,
    metrics: Vec<(SharedString, SharedString)>,
}

impl StatsExplorer {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        metrics: Vec<(SharedString, SharedString)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            metrics,
        }
    }
}

impl RenderOnce for StatsExplorer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div().w_full().flex().flex_row().flex_wrap().gap(s.gap_md());
        for (label, value) in self.metrics {
            row = row.child(
                div()
                    .p(s.inset_sm())
                    .rounded(a.radius())
                    .bg(a.palette().sunken.gpui())
                    .flex()
                    .flex_col()
                    .gap(px(2.))
                    .child(Text::new(a, label).role(TextRole::Caption).muted(true))
                    .child(Text::new(a, value).role(TextRole::Code).medium(true)),
            );
        }
        Card::new(a)
            .child(Text::new(a, self.title).role(TextRole::Heading).medium(true))
            .child(row)
    }
}

/// Multi-status count & proportional bar breakdown widget.
#[derive(IntoElement)]
pub struct StatusBreakdown {
    appearance: Appearance,
    title: Option<SharedString>,
    items: Vec<(SharedString, usize, Tone)>,
}

impl StatusBreakdown {
    pub fn new(appearance: &Appearance, items: Vec<(SharedString, usize, Tone)>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            items,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl RenderOnce for StatusBreakdown {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let total = self.items.iter().map(|(_, c, _)| *c).sum::<usize>().max(1);
        let mut bar = div()
            .w_full()
            .h(px(10.))
            .rounded_full()
            .overflow_hidden()
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_row();
        let mut legend = div().w_full().flex().flex_row().flex_wrap().gap(s.gap_md());
        for (label, count, tone) in self.items {
            let frac = (count as f32) / (total as f32);
            let c = feedback::colors(a, tone);
            bar = bar.child(div().h_full().w(relative(frac)).bg(c.foreground.gpui()));
            legend = legend.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(px(4.))
                    .child(div().w(px(8.)).h(px(8.)).rounded_full().bg(c.foreground.gpui()))
                    .child(Text::new(a, format!("{label}: {count}")).role(TextRole::Caption)),
            );
        }
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        Card::new(a).child(col.child(bar).child(legend))
    }
}

/// Vector / embedding similarity search explorer showing matched IDs and scores.
#[derive(IntoElement)]
pub struct VectorExplorer {
    appearance: Appearance,
    dimensions: usize,
    neighbors: Vec<(SharedString, f32)>,
}

impl VectorExplorer {
    pub fn new(
        appearance: &Appearance,
        dimensions: usize,
        neighbors: Vec<(SharedString, f32)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            dimensions,
            neighbors,
        }
    }
}

impl RenderOnce for VectorExplorer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(
                Text::new(a, format!("Vector index ({}d)", self.dimensions))
                    .role(TextRole::Heading)
                    .medium(true),
            );
        for (id, score) in self.neighbors {
            let pct = score.clamp(0.0, 1.0);
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(div().w(px(120.)).flex_none().child(Text::new(a, id).role(TextRole::Code)))
                    .child(
                        div()
                            .flex_1()
                            .h(px(8.))
                            .rounded_full()
                            .bg(a.palette().sunken.gpui())
                            .child(div().h_full().w(relative(pct)).rounded_full().bg(a.palette().primary.gpui())),
                    )
                    .child(Text::new(a, format!("{score:.3}")).role(TextRole::Code).muted(true)),
            );
        }
        Card::new(a).child(col)
    }
}
