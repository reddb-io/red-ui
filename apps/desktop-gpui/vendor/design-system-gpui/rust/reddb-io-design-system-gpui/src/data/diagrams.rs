use crate::base::{Badge, Button, ButtonVariant, Card, StatusIndicator, Text, Tone};
use crate::{Appearance, ControlSize, TextRole};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Role, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    div, px,
};

/// Framed diagram canvas with optional title and caption.
#[derive(IntoElement)]
pub struct Diagram {
    appearance: Appearance,
    id: ElementId,
    title: Option<SharedString>,
    children: crate::Children,
}

impl Diagram {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: None,
            children: crate::Children::new(),
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

impl ParentElement for Diagram {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Diagram {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Image)
            .w_full()
            .p(s.inset_md())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_col()
            .gap(s.gap_md());
        if let Some(title) = self.title {
            root = root.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        root.children(self.children)
    }
}

/// Entity-Relationship diagram displaying tables, columns, and relations.
#[derive(IntoElement)]
pub struct EntityRelationship {
    appearance: Appearance,
    entities: Vec<(SharedString, Vec<SharedString>)>,
}

impl EntityRelationship {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            entities: Vec::new(),
        }
    }

    pub fn entity(mut self, name: impl Into<SharedString>, fields: Vec<SharedString>) -> Self {
        self.entities.push((name.into(), fields));
        self
    }
}

impl RenderOnce for EntityRelationship {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div().w_full().flex().flex_row().flex_wrap().gap(s.gap_md());
        for (name, fields) in self.entities {
            let mut body = div().flex().flex_col().gap(px(4.)).child(
                Text::new(a, name).role(TextRole::Code).medium(true),
            );
            for f in fields {
                body = body.child(Text::new(a, f).role(TextRole::Caption).muted(true));
            }
            row = row.child(Card::new(a).child(body));
        }
        row
    }
}

/// Stacked exploded architectural layers with indentation offsets.
#[derive(IntoElement)]
pub struct ExplodedLayers {
    appearance: Appearance,
    layers: Vec<(SharedString, SharedString)>,
}

impl ExplodedLayers {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            layers: Vec::new(),
        }
    }

    pub fn layer(
        mut self,
        title: impl Into<SharedString>,
        subtitle: impl Into<SharedString>,
    ) -> Self {
        self.layers.push((title.into(), subtitle.into()));
        self
    }
}

impl RenderOnce for ExplodedLayers {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        for (idx, (title, subtitle)) in self.layers.into_iter().enumerate() {
            let offset = px((idx as f32) * 12.0);
            col = col.child(
                div().pl(offset).child(
                    Card::new(a)
                        .child(Text::new(a, title).role(TextRole::Body).medium(true))
                        .child(Text::new(a, subtitle).role(TextRole::Caption).muted(true)),
                ),
            );
        }
        col
    }
}

/// Node-and-edge topology graph diagram.
#[derive(IntoElement)]
pub struct Graph {
    appearance: Appearance,
    id: ElementId,
    nodes: Vec<SharedString>,
    edges: Vec<(SharedString, SharedString)>,
}

impl Graph {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        nodes: Vec<SharedString>,
        edges: Vec<(SharedString, SharedString)>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            nodes,
            edges,
        }
    }
}

impl RenderOnce for Graph {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut node_row = div().flex().flex_row().flex_wrap().gap(s.gap_sm());
        for (idx, n) in self.nodes.into_iter().enumerate() {
            node_row = node_row.child(Badge::new(a, (self.id.clone(), SharedString::from(idx.to_string())), n));
        }
        let mut edge_col = div().flex().flex_col().gap(px(2.));
        for (from, to) in self.edges {
            edge_col = edge_col.child(Text::new(a, format!("{from} → {to}")).role(TextRole::Code).muted(true));
        }
        Card::new(a).child(node_row).child(edge_col)
    }
}

/// Isometric architectural block tile with top face label and depth edge.
#[derive(IntoElement)]
pub struct IsometricBlock {
    appearance: Appearance,
    label: SharedString,
    sublabel: Option<SharedString>,
}

impl IsometricBlock {
    pub fn new(appearance: &Appearance, label: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            label: label.into(),
            sublabel: None,
        }
    }

    pub fn sublabel(mut self, sublabel: impl Into<SharedString>) -> Self {
        self.sublabel = Some(sublabel.into());
        self
    }
}

impl RenderOnce for IsometricBlock {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut inner = div()
            .p(s.inset_md())
            .rounded(a.panel_radius())
            .border_1()
            .border_b_2()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().raised.gpui())
            .flex()
            .flex_col()
            .gap(px(2.))
            .child(Text::new(a, self.label).role(TextRole::Body).medium(true));
        if let Some(sub) = self.sublabel {
            inner = inner.child(Text::new(a, sub).role(TextRole::Caption).muted(true));
        }
        inner
    }
}

/// Composed isometric architectural scene arranging `IsometricBlock` elements.
#[derive(IntoElement)]
pub struct IsometricScene {
    appearance: Appearance,
    children: crate::Children,
}

impl IsometricScene {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for IsometricScene {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for IsometricScene {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .w_full()
            .p(s.inset_lg())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_row()
            .flex_wrap()
            .gap(s.gap_md())
            .children(self.children)
    }
}

/// Layered visual stack of ordered runtime/memory/storage frames.
#[derive(IntoElement)]
pub struct ObjectStack {
    appearance: Appearance,
    frames: Vec<SharedString>,
}

impl ObjectStack {
    pub fn new(appearance: &Appearance, frames: Vec<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            frames,
        }
    }
}

impl RenderOnce for ObjectStack {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(px(4.));
        for frame in self.frames {
            col = col.child(
                div()
                    .w_full()
                    .px(s.inset_md())
                    .py(s.inset_sm())
                    .rounded(a.radius())
                    .border_1()
                    .border_color(a.palette().border.gpui())
                    .bg(a.palette().raised.gpui())
                    .child(Text::new(a, frame).role(TextRole::Code)),
            );
        }
        col
    }
}

/// Interactive pan-and-zoom bounded viewport with zoom HUD controls.
#[derive(IntoElement)]
pub struct PanZoomViewport {
    appearance: Appearance,
    id: ElementId,
    zoom_pct: u32,
    on_reset: Option<Box<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    children: crate::Children,
}

impl PanZoomViewport {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            zoom_pct: 100,
            on_reset: None,
            children: crate::Children::new(),
        }
    }

    /// The scale the content is drawn at. GPUI cannot scale arbitrary elements, so
    /// the owner sizes its content by this factor and passes the same value here.
    pub fn zoom_pct(mut self, zoom_pct: u32) -> Self {
        self.zoom_pct = zoom_pct;
        self
    }

    /// Shows the Reset control and calls back when it is used. The owner returns
    /// its content, and `zoom_pct`, to 100.
    pub fn on_reset(mut self, reset: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_reset = Some(Box::new(reset));
        self
    }
}

impl ParentElement for PanZoomViewport {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for PanZoomViewport {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Region)
            .w_full()
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .overflow_hidden()
            .flex()
            .flex_col()
            .child(
                div()
                    .w_full()
                    .px(s.inset_sm())
                    .py(px(4.))
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .bg(a.palette().raised.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .child(Text::new(a, format!("{}%", self.zoom_pct)).role(TextRole::Code).muted(true))
                    .children(self.on_reset.map(|reset| {
                        Button::new(a, (self.id, "reset"), "Reset")
                            .variant(ButtonVariant::Ghost)
                            .size(ControlSize::Sm)
                            .on_click(reset)
                    })),
            )
            .child(div().w_full().p(s.inset_md()).children(self.children))
    }
}

/// Framed spatial scene viewport with optional HUD label.
#[derive(IntoElement)]
pub struct SceneViewport {
    appearance: Appearance,
    label: Option<SharedString>,
    children: crate::Children,
}

impl SceneViewport {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            label: None,
            children: crate::Children::new(),
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}

impl ParentElement for SceneViewport {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for SceneViewport {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut root = div()
            .w_full()
            .min_h(px(160.))
            .p(s.inset_md())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_col()
            .gap(s.gap_sm());
        if let Some(label) = self.label {
            root = root.child(Text::new(a, label).role(TextRole::Caption).muted(true));
        }
        root.children(self.children)
    }
}

/// Structured database/type schema diagram displaying tables and typed columns.
#[derive(IntoElement)]
pub struct SchemaDiagram {
    appearance: Appearance,
    tables: Vec<(SharedString, Vec<(SharedString, SharedString)>)>,
}

impl SchemaDiagram {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            tables: Vec::new(),
        }
    }

    pub fn table(
        mut self,
        name: impl Into<SharedString>,
        columns: Vec<(SharedString, SharedString)>,
    ) -> Self {
        self.tables.push((name.into(), columns));
        self
    }
}

impl RenderOnce for SchemaDiagram {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div().w_full().flex().flex_row().flex_wrap().gap(s.gap_md());
        for (name, cols) in self.tables {
            let mut body = div()
                .flex()
                .flex_col()
                .gap(px(4.))
                .child(Text::new(a, name).role(TextRole::Heading).medium(true));
            for (col_name, col_type) in cols {
                body = body.child(
                    div()
                        .w_full()
                        .flex()
                        .flex_row()
                        .justify_between()
                        .gap(s.gap_md())
                        .child(Text::new(a, col_name).role(TextRole::Code))
                        .child(Text::new(a, col_type).role(TextRole::Caption).muted(true)),
                );
            }
            row = row.child(Card::new(a).child(body));
        }
        row
    }
}

/// Sequence diagram depicting participants and ordered message exchanges.
#[derive(IntoElement)]
pub struct SequenceDiagram {
    appearance: Appearance,
    messages: Vec<(SharedString, SharedString, SharedString)>,
}

impl SequenceDiagram {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            messages: Vec::new(),
        }
    }

    pub fn message(
        mut self,
        from: impl Into<SharedString>,
        to: impl Into<SharedString>,
        label: impl Into<SharedString>,
    ) -> Self {
        self.messages.push((from.into(), to.into(), label.into()));
        self
    }
}

impl RenderOnce for SequenceDiagram {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        for (from, to, label) in self.messages {
            col = col.child(
                div()
                    .w_full()
                    .px(s.inset_sm())
                    .py(px(4.))
                    .rounded(a.radius())
                    .border_1()
                    .border_color(a.palette().border.gpui())
                    .bg(a.palette().raised.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(Text::new(a, format!("{from} → {to}")).role(TextRole::Code).medium(true))
                    .child(Text::new(a, label).role(TextRole::Caption).muted(true)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Directed workflow pipeline diagram with stage statuses.
#[derive(IntoElement)]
pub struct WorkflowDiagram {
    appearance: Appearance,
    stages: Vec<(SharedString, Tone)>,
}

impl WorkflowDiagram {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            stages: Vec::new(),
        }
    }

    pub fn stage(mut self, name: impl Into<SharedString>, tone: Tone) -> Self {
        self.stages.push((name.into(), tone));
        self
    }
}

impl RenderOnce for WorkflowDiagram {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div().w_full().flex().flex_row().flex_wrap().items_center().gap(s.gap_sm());
        for (idx, (name, tone)) in self.stages.into_iter().enumerate() {
            if idx > 0 {
                row = row.child(Text::new(a, "→").role(TextRole::Caption).muted(true));
            }
            row = row.child(
                div()
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .rounded(a.radius())
                    .border_1()
                    .border_color(a.palette().border.gpui())
                    .bg(a.palette().raised.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .child(StatusIndicator::new(a, name.clone()).tone(tone))
                    .child(Text::new(a, name).role(TextRole::Body).medium(true)),
            );
        }
        Card::new(a).child(row)
    }
}
