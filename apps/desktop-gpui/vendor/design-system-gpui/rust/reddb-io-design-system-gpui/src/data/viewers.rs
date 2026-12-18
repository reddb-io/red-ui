use super::geometry::span_on_track;
use crate::base::{Badge, Card, StatusIndicator, Text, Tone, feedback};
use crate::{Appearance, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Role, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    div, px, relative,
};

/// Timestamped activity timeline with category/actor/tone entries.
#[derive(IntoElement)]
pub struct ActivityTimeline {
    appearance: Appearance,
    events: Vec<(SharedString, SharedString, Tone)>,
}

impl ActivityTimeline {
    pub fn new(appearance: &Appearance, events: Vec<(SharedString, SharedString, Tone)>) -> Self {
        Self {
            appearance: appearance.clone(),
            events,
        }
    }
}

impl RenderOnce for ActivityTimeline {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        for (ts, summary, tone) in self.events {
            col = col.child(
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
                            .child(StatusIndicator::new(a, summary.clone()).tone(tone))
                            .child(Text::new(a, summary).role(TextRole::Body)),
                    )
                    .child(Text::new(a, ts).role(TextRole::Code).muted(true)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Monospace code input/editor field with optional language tag and line gutter.
#[derive(IntoElement)]
pub struct CodeField {
    appearance: Appearance,
    id: ElementId,
    language: Option<SharedString>,
    code: SharedString,
}

impl CodeField {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        code: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            language: None,
            code: code.into(),
        }
    }

    pub fn language(mut self, language: impl Into<SharedString>) -> Self {
        self.language = Some(language.into());
        self
    }
}

impl RenderOnce for CodeField {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut root = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::TextInput)
            .w_full()
            .rounded(a.radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .overflow_hidden()
            .flex()
            .flex_col();
        if let Some(lang) = self.language {
            root = root.child(
                div()
                    .w_full()
                    .px(s.inset_sm())
                    .py(px(4.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .bg(a.palette().raised.gpui())
                    .child(Badge::new(a, (self.id, "lang"), lang)),
            );
        }
        let mut lines = div().w_full().p(s.inset_sm()).flex().flex_col().gap(px(2.));
        for (idx, line) in self.code.lines().enumerate() {
            lines = lines.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .gap(s.gap_sm())
                    .child(
                        div()
                            .w(px(28.))
                            .flex_none()
                            .child(Text::new(a, format!("{:>3}", idx + 1)).role(TextRole::Code).muted(true)),
                    )
                    .child(Text::new(a, line.to_string()).role(TextRole::Code)),
            );
        }
        root.child(lines)
    }
}

/// Structured document inspector frame showing document path/title and formatted content.
#[derive(IntoElement)]
pub struct DocumentViewer {
    appearance: Appearance,
    title: SharedString,
    content: SharedString,
}

impl DocumentViewer {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        content: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            content: content.into(),
        }
    }
}

impl RenderOnce for DocumentViewer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        Card::new(a)
            .child(Text::new(a, self.title).role(TextRole::Heading).medium(true))
            .child(
                div()
                    .w_full()
                    .p(s.inset_sm())
                    .rounded(a.radius())
                    .bg(a.palette().sunken.gpui())
                    .child(Text::new(a, self.content).role(TextRole::Code)),
            )
    }
}

/// Dense structured event log viewer with level badges and timestamps.
#[derive(IntoElement)]
pub struct EventLog {
    appearance: Appearance,
    id: ElementId,
    entries: Vec<(SharedString, SharedString, Tone, SharedString)>,
}

impl EventLog {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        entries: Vec<(SharedString, SharedString, Tone, SharedString)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            entries,
        }
    }
}

impl RenderOnce for EventLog {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        for (idx, (ts, level, tone, msg)) in self.entries.into_iter().enumerate() {
            col = col.child(
                div()
                    .w_full()
                    .py(px(3.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(Text::new(a, ts).role(TextRole::Code).muted(true))
                    .child(Badge::new(a, (self.id.clone(), SharedString::from(idx.to_string())), level).tone(tone))
                    .child(div().flex_1().min_w_0().child(Text::new(a, msg).role(TextRole::Code))),
            );
        }
        Card::new(a).child(col)
    }
}

/// Binary hex + ASCII gutter inspector displaying 16-byte aligned rows.
#[derive(IntoElement)]
pub struct HexViewer {
    appearance: Appearance,
    bytes: Vec<u8>,
}

impl HexViewer {
    pub fn new(appearance: &Appearance, bytes: Vec<u8>) -> Self {
        Self {
            appearance: appearance.clone(),
            bytes,
        }
    }
}

impl RenderOnce for HexViewer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(px(2.));
        for (row_idx, chunk) in self.bytes.chunks(16).enumerate() {
            let offset = format!("{:08x}", row_idx * 16);
            let hex_part: String = chunk
                .iter()
                .map(|b| format!("{b:02x}"))
                .collect::<Vec<_>>()
                .join(" ");
            let ascii_part: String = chunk
                .iter()
                .map(|&b| if matches!(b, 0x20..=0x7e) { b as char } else { '.' })
                .collect();
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .gap(s.gap_md())
                    .child(Text::new(a, offset).role(TextRole::Code).muted(true))
                    .child(div().flex_1().child(Text::new(a, hex_part).role(TextRole::Code)))
                    .child(Text::new(a, ascii_part).role(TextRole::Code).muted(true)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Dense fleet/shard health state grid using semantic feedback tones.
#[derive(IntoElement)]
pub struct StateGrid {
    appearance: Appearance,
    cells: Vec<(SharedString, Tone)>,
}

impl StateGrid {
    pub fn new(appearance: &Appearance, cells: Vec<(SharedString, Tone)>) -> Self {
        Self {
            appearance: appearance.clone(),
            cells,
        }
    }
}

impl RenderOnce for StateGrid {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut grid = div().w_full().flex().flex_row().flex_wrap().gap(px(4.));
        for (label, tone) in self.cells {
            let c = feedback::colors(a, tone);
            grid = grid.child(
                div()
                    .px(s.inset_sm())
                    .py(px(4.))
                    .rounded(a.radius())
                    .border_1()
                    .border_color(c.border.gpui())
                    .bg(c.surface.gpui())
                    .child(
                        a.text(TextRole::Code)
                            .font_family(a.mono_family())
                            .text_color(c.foreground.gpui())
                            .child(label),
                    ),
            );
        }
        Card::new(a).child(grid)
    }
}

/// Monospace terminal session transcript frame with command prompt and exit status.
#[derive(IntoElement)]
pub struct TerminalSession {
    appearance: Appearance,
    id: ElementId,
    command: SharedString,
    lines: Vec<SharedString>,
    exit_code: Option<i32>,
}

impl TerminalSession {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        command: impl Into<SharedString>,
        lines: Vec<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            command: command.into(),
            lines,
            exit_code: None,
        }
    }

    pub fn exit_code(mut self, code: i32) -> Self {
        self.exit_code = Some(code);
        self
    }
}

impl RenderOnce for TerminalSession {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut header = div()
            .w_full()
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .child(Text::new(a, format!("$ {}", self.command)).role(TextRole::Code).medium(true));
        if let Some(code) = self.exit_code {
            let tone = if code == 0 { Tone::Success } else { Tone::Danger };
            header = header.child(Badge::new(a, (self.id, "exit"), format!("exit {code}")).tone(tone));
        }
        let mut body = div().w_full().flex().flex_col().gap(px(2.));
        for line in self.lines {
            body = body.child(Text::new(a, line).role(TextRole::Code).muted(true));
        }
        Card::new(a).child(header).child(body)
    }
}

/// Distributed tracing waterfall showing spans positioned across a normalized trace timeline.
#[derive(IntoElement)]
pub struct TraceWaterfall {
    appearance: Appearance,
    spans: Vec<(SharedString, f32, f32, Tone)>,
}

impl TraceWaterfall {
    pub fn new(appearance: &Appearance, spans: Vec<(SharedString, f32, f32, Tone)>) -> Self {
        Self {
            appearance: appearance.clone(),
            spans,
        }
    }
}

impl RenderOnce for TraceWaterfall {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        for (name, offset_pct, dur_pct, tone) in self.spans {
            let bar = span_on_track(offset_pct.into(), dur_pct.into());
            let c = feedback::colors(a, tone);
            col = col.child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(div().w(px(140.)).flex_none().child(Text::new(a, name).role(TextRole::Code)))
                    .child(
                        div()
                            .flex_1()
                            .h(px(12.))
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

/// Windowed virtual list container rendering visible slice children and total item summary.
#[derive(IntoElement)]
pub struct VirtualList {
    appearance: Appearance,
    id: ElementId,
    total_count: usize,
    children: crate::Children,
}

impl VirtualList {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, total_count: usize) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            total_count,
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for VirtualList {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for VirtualList {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let visible = self.children.len();
        div()
            .id(self.id)
            .test_support()
            .role(Role::List)
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(
                Text::new(a, format!("Showing {visible} of {} items", self.total_count))
                    .role(TextRole::Caption)
                    .muted(true),
            )
            .children(self.children)
    }
}

/// Structured XML/DOM tree viewer rendering indented tag nodes and attributes.
#[derive(IntoElement)]
pub struct XmlTree {
    appearance: Appearance,
    nodes: Vec<(usize, SharedString, Option<SharedString>)>,
}

impl XmlTree {
    pub fn new(
        appearance: &Appearance,
        nodes: Vec<(usize, SharedString, Option<SharedString>)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            nodes,
        }
    }
}

impl RenderOnce for XmlTree {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut col = div().w_full().flex().flex_col().gap(px(2.));
        for (depth, tag, text) in self.nodes {
            let indent = px((depth as f32) * 14.0);
            let line = match text {
                Some(t) => format!("<{tag}>{t}</{tag}>"),
                None => format!("<{tag}>"),
            };
            col = col.child(div().pl(indent).child(Text::new(a, line).role(TextRole::Code)));
        }
        Card::new(a).child(col)
    }
}
