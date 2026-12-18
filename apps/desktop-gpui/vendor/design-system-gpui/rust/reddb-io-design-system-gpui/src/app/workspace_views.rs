use super::primitives::Pill;
use crate::base::{
    Avatar, Badge, Button, ButtonVariant, Card, CollectionFeedback,
    Text, Tone, feedback, status_dot,
};
use crate::{Appearance, ControlSize, TextRole};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px,
};
use std::rc::Rc;

/// Chronological activity entry inside `ActivityFeed`.
#[derive(Clone, Debug)]
pub struct ActivityItem {
    pub actor: SharedString,
    pub action: SharedString,
    pub timestamp: SharedString,
    pub tone: Tone,
}

/// Chronological workspace activity stream.
#[derive(IntoElement)]
pub struct ActivityFeed {
    appearance: Appearance,
    feedback: CollectionFeedback,
    items: Vec<ActivityItem>,
}

impl ActivityFeed {
    pub fn new(appearance: &Appearance, items: Vec<ActivityItem>) -> Self {
        Self {
            appearance: appearance.clone(),
            feedback: CollectionFeedback::ready(),
            items,
        }
    }

    /// Binds the collection request state without affecting surrounding controls.
    pub fn collection(mut self, feedback: CollectionFeedback) -> Self {
        self.feedback = feedback;
        self
    }
}

impl RenderOnce for ActivityFeed {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let count = self.items.len();
        let mut list = div().w_full().flex().flex_col().gap(s.gap_sm());
        for item in self.items {
            list = list.child(
                div()
                    .w_full()
                    .py(s.gap_sm())
                    .border_b_1()
                    .border_color(a.palette().border.gpui())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(
                        div()
                            .flex_1()
                            .min_w_0()
                            .flex()
                            .flex_row()
                            .items_center()
                            .gap(s.gap_sm())
                            .child(status_dot(a, item.tone))
                            .child(Text::new(a, item.actor).role(TextRole::Body).medium(true))
                            .child(Text::new(a, item.action).role(TextRole::Body).muted(true)),
                    )
                    .child(Text::new(a, item.timestamp).role(TextRole::Caption).muted(true)),
            );
        }
        self.feedback.body(a, count, "No activity", list)
    }
}

/// Active filter chip bar with clear hook.
#[derive(IntoElement)]
pub struct Filter {
    appearance: Appearance,
    id: ElementId,
    active_filters: Vec<SharedString>,
    on_clear: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl Filter {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        active_filters: Vec<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            active_filters,
            on_clear: None,
        }
    }

    pub fn on_clear(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_clear = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for Filter {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Toolbar)
            .w_full()
            .flex()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap(s.gap_sm());
        for label in self.active_filters {
            row = row.child(Pill::new(a, label).tone(Tone::Info));
        }
        if let Some(clear) = self.on_clear {
            row = row.child(
                Button::new(a, (self.id, "clear"), "Clear")
                    .variant(ButtonVariant::Ghost)
                    .size(ControlSize::Sm)
                    .on_click(move |ev, win, cx| clear(ev, win, cx)),
            );
        }
        row
    }
}

/// Faceted category filter list showing option labels, counts, and selection state.
#[derive(IntoElement)]
pub struct CategoryFilter {
    grouped: bool,
    appearance: Appearance,
    title: SharedString,
    categories: Vec<(SharedString, usize, bool)>,
    options: Option<(ElementId, bool, Rc<dyn Fn(Option<usize>, &mut Window, &mut App)>)>,
}

impl CategoryFilter {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            categories: Vec::new(),
            grouped: false,
            options: None,
        }
    }

    /// Use a compact uppercase heading and a rule beside the nested options.
    pub fn grouped(mut self, grouped: bool) -> Self {
        self.grouped = grouped;
        self
    }

    /// Controlled disclosure and checkbox activation. None toggles the group.
    pub fn interactive(mut self, id: impl Into<ElementId>, open: bool,
        change: impl Fn(Option<usize>, &mut Window, &mut App) + 'static) -> Self {
        self.options = Some((id.into(), open, Rc::new(change)));
        self
    }

    pub fn category(mut self, label: impl Into<SharedString>, count: usize, active: bool) -> Self {
        self.categories.push((label.into(), count, active));
        self
    }
}

impl RenderOnce for CategoryFilter {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        if let Some((id, open, change)) = self.options {
            use crate::base::{Checkbox, CheckboxState, Disclosure};
            let checked = self.categories.iter().filter(|(_, _, active)| *active).count();
            let title = if checked == 0 { self.title.to_string() } else {
                format!("{} {}/{}", self.title, checked, self.categories.len())
            };
            let mut body = div().flex().flex_col().gap(s.gap_sm());
            let title = if self.grouped {
                body = body.border_l_1().border_color(a.palette().border.gpui()).pl(s.inset_sm());
                title.to_uppercase()
            } else { title };
            for (idx, (label, count, active)) in self.categories.into_iter().enumerate() {
                let select = change.clone();
                body = body.child(Checkbox::new(a, (id.clone(), idx.to_string()), format!("{label} ({count})"),
                    if active { CheckboxState::Checked } else { CheckboxState::Unchecked })
                    .on_change(move |_, window, cx| select(Some(idx), window, cx)));
            }
            return div().child(Disclosure::new(a, id, title).open(open).content(body)
                .on_open_change(move |_, window, cx| change(None, window, cx)));
        }
        let mut col = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(Text::new(a, self.title).role(TextRole::Caption).muted(true).medium(true));
        for (idx, (label, count, active)) in self.categories.into_iter().enumerate() {
            col = col.child(
                div()
                    .w_full()
                    .px(s.inset_sm())
                    .py(px(4.))
                    .rounded(a.radius())
                    .bg(if active {
                        a.palette().raised.gpui()
                    } else {
                        a.palette().canvas.gpui()
                    })
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .child(Text::new(a, label).role(a.field_role()).medium(active))
                    .child(Badge::new(a, ("cat-filter", idx), count.to_string())),
            );
        }
        col
    }
}

/// Structured key-value property panel for entity attributes and metadata.
#[derive(IntoElement)]
pub struct PropertyPanel {
    appearance: Appearance,
    title: Option<SharedString>,
    properties: Vec<(SharedString, SharedString)>,
}

impl PropertyPanel {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            title: None,
            properties: Vec::new(),
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    pub fn property(
        mut self,
        key: impl Into<SharedString>,
        value: impl Into<SharedString>,
    ) -> Self {
        self.properties.push((key.into(), value.into()));
        self
    }
}

impl RenderOnce for PropertyPanel {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Caption).muted(true).medium(true));
        }
        for (k, v) in self.properties {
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
                    .gap(s.gap_md())
                    .child(Text::new(a, k).role(TextRole::Caption).muted(true))
                    .child(Text::new(a, v).role(TextRole::Code)),
            );
        }
        Card::new(a).child(col)
    }
}

/// Inspector pane for a selected workspace entity with title, type badge, and body slots.
#[derive(IntoElement)]
pub struct EntityInspector {
    appearance: Appearance,
    id: ElementId,
    name: SharedString,
    kind: Option<SharedString>,
    children: crate::Children,
}

impl EntityInspector {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        name: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            name: name.into(),
            kind: None,
            children: crate::Children::new(),
        }
    }

    pub fn kind(mut self, kind: impl Into<SharedString>) -> Self {
        self.kind = Some(kind.into());
        self
    }
}

impl ParentElement for EntityInspector {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for EntityInspector {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut header = div()
            .w_full()
            .pb(s.inset_sm())
            .border_b_1()
            .border_color(a.palette().border.gpui())
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_sm())
            .child(Text::new(a, self.name).role(TextRole::Heading).medium(true));
        if let Some(kind) = self.kind {
            header = header.child(Badge::new(a, (self.id, "kind"), kind));
        }
        div()
            .w_full()
            .p(s.inset_md())
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_col()
            .gap(s.gap_md())
            .child(header)
            .children(self.children)
    }
}

/// Lifecycle progression rail visualizing entity journey stages.
#[derive(IntoElement)]
pub struct EntityJourney {
    appearance: Appearance,
    stages: Vec<(SharedString, Tone)>,
}

impl EntityJourney {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            stages: Vec::new(),
        }
    }

    pub fn stage(mut self, label: impl Into<SharedString>, tone: Tone) -> Self {
        self.stages.push((label.into(), tone));
        self
    }
}

impl RenderOnce for EntityJourney {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div()
            .w_full()
            .flex()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap(s.gap_sm());
        for (idx, (label, tone)) in self.stages.into_iter().enumerate() {
            if idx > 0 {
                row = row.child(Text::new(a, "→").role(TextRole::Caption).muted(true));
            }
            row = row.child(Pill::new(a, label).tone(tone));
        }
        row
    }
}

/// Structured task card with title, status tone, assignee, and metadata.
#[derive(IntoElement)]
pub struct TaskCard {
    appearance: Appearance,
    title: SharedString,
    status: SharedString,
    tone: Tone,
    assignee: Option<SharedString>,
    meta: Option<SharedString>,
}

impl TaskCard {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        status: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            status: status.into(),
            tone: Tone::Neutral,
            assignee: None,
            meta: None,
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn assignee(mut self, assignee: impl Into<SharedString>) -> Self {
        self.assignee = Some(assignee.into());
        self
    }

    pub fn meta(mut self, meta: impl Into<SharedString>) -> Self {
        self.meta = Some(meta.into());
        self
    }
}

impl RenderOnce for TaskCard {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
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
                    .child(Text::new(a, self.title).role(TextRole::Body).medium(true))
                    .child(Pill::new(a, self.status).tone(self.tone)),
            );
        if self.assignee.is_some() || self.meta.is_some() {
            let mut footer = div()
                .w_full()
                .flex()
                .flex_row()
                .items_center()
                .justify_between()
                .gap(s.gap_sm());
            if let Some(assignee) = self.assignee {
                footer = footer.child(Text::new(a, assignee).role(TextRole::Caption).muted(true));
            }
            if let Some(meta) = self.meta {
                footer = footer.child(Text::new(a, meta).role(TextRole::Code).muted(true));
            }
            col = col.child(footer);
        }
        Card::new(a).child(col)
    }
}

/// Ordered list of task cards with optional section header and empty-state fallback.
#[derive(IntoElement)]
pub struct TaskList {
    appearance: Appearance,
    feedback: CollectionFeedback,
    title: Option<SharedString>,
    children: crate::Children,
}

impl TaskList {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            feedback: CollectionFeedback::ready(),
            title: None,
            children: crate::Children::new(),
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    /// Binds the collection request state without affecting surrounding controls.
    pub fn collection(mut self, feedback: CollectionFeedback) -> Self {
        self.feedback = feedback;
        self
    }
}

impl ParentElement for TaskList {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for TaskList {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut col = div().w_full().flex().flex_col().gap(s.gap_sm());
        if let Some(title) = self.title {
            col = col.child(Text::new(a, title).role(TextRole::Heading).medium(true));
        }
        let count = self.children.len();
        let list = div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .children(self.children);
        col.child(self.feedback.body(a, count, "No tasks", list))
    }
}

/// Single line inside `Diff`.
#[derive(Clone, Debug)]
pub enum DiffLine {
    Context(SharedString),
    Added(SharedString),
    Removed(SharedString),
}

/// Semantic unified line diff renderer using success/danger feedback tokens.
#[derive(IntoElement)]
pub struct Diff {
    appearance: Appearance,
    lines: Vec<DiffLine>,
}

impl Diff {
    pub fn new(appearance: &Appearance, lines: Vec<DiffLine>) -> Self {
        Self {
            appearance: appearance.clone(),
            lines,
        }
    }
}

impl RenderOnce for Diff {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let add = feedback::colors(a, Tone::Success);
        let rem = feedback::colors(a, Tone::Danger);
        let mut body = div()
            .w_full()
            .rounded(a.radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
            .overflow_hidden()
            .flex()
            .flex_col();

        for line in self.lines {
            let (prefix, text, bg, fg) = match line {
                DiffLine::Context(t) => (" ", t, a.palette().sunken, a.palette().ink),
                DiffLine::Added(t) => ("+", t, add.surface, add.foreground),
                DiffLine::Removed(t) => ("-", t, rem.surface, rem.foreground),
            };
            body = body.child(
                div()
                    .w_full()
                    .px(s.inset_sm())
                    .py(px(2.))
                    .bg(bg.gpui())
                    .flex()
                    .flex_row()
                    .gap(s.gap_sm())
                    .child(
                        a.text(TextRole::Code)
                            .font_family(a.mono_family())
                            .text_color(fg.gpui())
                            .child(format!("{prefix} {text}")),
                    ),
            );
        }
        body
    }
}

/// Reviewable change-set panel pairing file path, line diff, and approve/reject buttons.
#[derive(IntoElement)]
pub struct ChangeReview {
    appearance: Appearance,
    id: ElementId,
    path: SharedString,
    lines: Vec<DiffLine>,
    on_approve: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    on_reject: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl ChangeReview {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        path: impl Into<SharedString>,
        lines: Vec<DiffLine>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            path: path.into(),
            lines,
            on_approve: None,
            on_reject: None,
        }
    }

    pub fn on_approve(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_approve = Some(Rc::new(handler));
        self
    }

    pub fn on_reject(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_reject = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for ChangeReview {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut actions = div().flex().flex_row().items_center().gap(s.gap_sm());
        if let Some(reject) = self.on_reject {
            actions = actions.child(
                Button::new(a, (self.id.clone(), "reject"), "Reject")
                    .variant(ButtonVariant::Ghost)
                    .size(ControlSize::Sm)
                    .on_click(move |ev, win, cx| reject(ev, win, cx)),
            );
        }
        if let Some(approve) = self.on_approve {
            actions = actions.child(
                Button::new(a, (self.id, "approve"), "Approve")
                    .variant(ButtonVariant::Primary)
                    .size(ControlSize::Sm)
                    .on_click(move |ev, win, cx| approve(ev, win, cx)),
            );
        }
        Card::new(a)
            .child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .child(Text::new(a, self.path).role(TextRole::Code))
                    .child(actions),
            )
            .child(Diff::new(a, self.lines))
    }
}

/// Human-in-the-loop approval prompt with risk tone and explicit Approve / Deny actions.
#[derive(IntoElement)]
pub struct ApprovalPrompt {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    summary: SharedString,
    tone: Tone,
    on_approve: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    on_deny: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl ApprovalPrompt {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
        summary: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            summary: summary.into(),
            tone: Tone::Warning,
            on_approve: None,
            on_deny: None,
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn on_approve(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_approve = Some(Rc::new(handler));
        self
    }

    pub fn on_deny(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_deny = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for ApprovalPrompt {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let c = feedback::colors(a, self.tone);
        let mut deny_btn = Button::new(a, (self.id.clone(), "deny"), "Deny")
            .variant(ButtonVariant::Secondary)
            .size(ControlSize::Sm);
        if let Some(cb) = self.on_deny {
            deny_btn = deny_btn.on_click(move |ev, win, cx| cb(ev, win, cx));
        }
        let mut approve_btn = Button::new(a, (self.id.clone(), "approve"), "Approve")
            .variant(ButtonVariant::Primary)
            .size(ControlSize::Sm);
        if let Some(cb) = self.on_approve {
            approve_btn = approve_btn.on_click(move |ev, win, cx| cb(ev, win, cx));
        }

        div()
            .id(self.id)
            .test_support()
            .role(Role::AlertDialog)
            .aria_label(self.title.clone())
            .w_full()
            .p(s.inset_md())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(c.border.gpui())
            .bg(c.surface.gpui())
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(
                a.text(TextRole::Heading)
                    .font_family(a.sans_family())
                    .text_color(c.foreground.gpui())
                    .child(self.title),
            )
            .child(Text::new(a, self.summary).role(TextRole::Body))
            .child(
                div()
                    .w_full()
                    .flex()
                    .flex_row()
                    .justify_end()
                    .gap(s.gap_sm())
                    .child(deny_btn)
                    .child(approve_btn),
            )
    }
}

/// Conversational chat message row with author avatar, timestamp, and content.
#[derive(IntoElement)]
pub struct ChatMessage {
    appearance: Appearance,
    id: ElementId,
    author: SharedString,
    content: SharedString,
    timestamp: Option<SharedString>,
    is_user: bool,
}

impl ChatMessage {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        author: impl Into<SharedString>,
        content: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            author: author.into(),
            content: content.into(),
            timestamp: None,
            is_user: false,
        }
    }

    pub fn timestamp(mut self, timestamp: impl Into<SharedString>) -> Self {
        self.timestamp = Some(timestamp.into());
        self
    }

    pub fn is_user(mut self, is_user: bool) -> Self {
        self.is_user = is_user;
        self
    }
}

impl RenderOnce for ChatMessage {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let bg = if self.is_user {
            a.palette().raised
        } else {
            a.palette().sunken
        };
        let initials: String = self
            .author
            .split_whitespace()
            .filter_map(|w| w.chars().next())
            .take(2)
            .collect();
        let fallback = if initials.is_empty() {
            "?".to_string()
        } else {
            initials.to_uppercase()
        };
        let mut header = div()
            .w_full()
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_sm())
            .child(Text::new(a, self.author.clone()).role(TextRole::Caption).medium(true));
        if let Some(ts) = self.timestamp {
            header = header.child(Text::new(a, ts).role(TextRole::Caption).muted(true));
        }
        div()
            .w_full()
            .p(s.inset_md())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(bg.gpui())
            .flex()
            .flex_row()
            .items_start()
            .gap(s.gap_sm())
            .child(Avatar::new(a, (self.id, "avatar"), self.author, fallback))
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .gap(s.gap_sm())
                    .child(header)
                    .child(Text::new(a, self.content).role(TextRole::Body)),
            )
    }
}

/// AI/chat prompt composer frame with input text preview and explicit send action.
#[derive(IntoElement)]
pub struct PromptComposer {
    appearance: Appearance,
    id: ElementId,
    value: SharedString,
    placeholder: SharedString,
    on_submit: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl PromptComposer {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            value: "".into(),
            placeholder: "Ask anything...".into(),
            on_submit: None,
        }
    }

    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = value.into();
        self
    }

    pub fn placeholder(mut self, placeholder: impl Into<SharedString>) -> Self {
        self.placeholder = placeholder.into();
        self
    }

    pub fn on_submit(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_submit = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for PromptComposer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let display = if self.value.is_empty() {
            self.placeholder
        } else {
            self.value.clone()
        };
        let mut send = Button::new(a, (self.id.clone(), "send"), "Send")
            .variant(ButtonVariant::Primary)
            .size(ControlSize::Sm);
        if let Some(cb) = self.on_submit {
            send = send.on_click(move |ev, win, cx| cb(ev, win, cx));
        }
        div()
            .id(self.id)
            .test_support()
            .w_full()
            .p(s.inset_sm())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().canvas.gpui())
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_sm())
            .child(
                div().flex_1().min_w_0().child(
                    Text::new(a, display)
                        .role(TextRole::Body)
                        .muted(self.value.is_empty()),
                ),
            )
            .child(send)
    }
}

/// Structured tool execution status row for agentic workspaces.
#[derive(IntoElement)]
pub struct ToolActivity {
    appearance: Appearance,
    tool_name: SharedString,
    status: SharedString,
    tone: Tone,
    duration: Option<SharedString>,
}

impl ToolActivity {
    pub fn new(
        appearance: &Appearance,
        tool_name: impl Into<SharedString>,
        status: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            tool_name: tool_name.into(),
            status: status.into(),
            tone: Tone::Info,
            duration: None,
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn duration(mut self, duration: impl Into<SharedString>) -> Self {
        self.duration = Some(duration.into());
        self
    }
}

impl RenderOnce for ToolActivity {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut right = div().flex().flex_row().items_center().gap(s.gap_sm());
        if let Some(dur) = self.duration {
            right = right.child(Text::new(a, dur).role(TextRole::Code).muted(true));
        }
        right = right.child(Pill::new(a, self.status).tone(self.tone));
        div()
            .w_full()
            .px(s.inset_sm())
            .py(s.gap_sm())
            .rounded(a.radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().sunken.gpui())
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
                    .child(status_dot(a, self.tone))
                    .child(Text::new(a, self.tool_name).role(TextRole::Code)),
            )
            .child(right)
    }
}

/// One selectable sub-option inside a ConfigPicker cascading lateral flyout.
#[derive(Clone, Debug)]
pub struct ConfigPickerSubOption {
    pub id: SharedString,
    pub label: SharedString,
    pub description: Option<SharedString>,
    pub badge: Option<SharedString>,
}

impl ConfigPickerSubOption {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            description: None,
            badge: None,
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn badge(mut self, badge: impl Into<SharedString>) -> Self {
        self.badge = Some(badge.into());
        self
    }
}

/// One primary row inside a ConfigPicker menu.
#[derive(Clone, Debug)]
pub struct ConfigPickerItem {
    pub id: SharedString,
    pub label: SharedString,
    pub detail: Option<SharedString>,
    pub badge: Option<SharedString>,
    pub icon_text: Option<SharedString>,
    pub sub_heading: Option<SharedString>,
    pub sub_options: Vec<ConfigPickerSubOption>,
}

impl ConfigPickerItem {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            detail: None,
            badge: None,
            icon_text: None,
            sub_heading: None,
            sub_options: Vec::new(),
        }
    }

    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }

    pub fn badge(mut self, badge: impl Into<SharedString>) -> Self {
        self.badge = Some(badge.into());
        self
    }

    pub fn icon_text(mut self, icon_text: impl Into<SharedString>) -> Self {
        self.icon_text = Some(icon_text.into());
        self
    }

    pub fn sub_options(
        mut self,
        heading: impl Into<SharedString>,
        options: Vec<ConfigPickerSubOption>,
    ) -> Self {
        self.sub_heading = Some(heading.into());
        self.sub_options = options;
        self
    }
}

/// One quota/usage metric displayed in the ConfigPicker footer flyout.
#[derive(Clone, Debug)]
pub struct ConfigPickerMetric {
    pub label: SharedString,
    pub subtitle: Option<SharedString>,
    pub value_text: SharedString,
    pub percent: f32,
}

/// Group of usage metrics displayed inside a ConfigPicker footer panel.
#[derive(Clone, Debug)]
pub struct ConfigPickerMetricGroup {
    pub heading: SharedString,
    pub metrics: Vec<ConfigPickerMetric>,
}

/// Footer usage/status entry attached to a ConfigPicker menu.
#[derive(Clone, Debug)]
pub struct ConfigPickerFooterPanel {
    pub label: SharedString,
    pub heading: Option<SharedString>,
    pub groups: Vec<ConfigPickerMetricGroup>,
}

/// Compact trigger opening a searchable cascading flyout picker (e.g. Provider -> Model -> Effort + Usage).
#[derive(IntoElement)]
pub struct ConfigPicker {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    heading: Option<SharedString>,
    items: Vec<ConfigPickerItem>,
    value: Option<SharedString>,
    sub_value: Option<SharedString>,
    open: bool,
    searchable: bool,
    footer_panel: Option<ConfigPickerFooterPanel>,
    on_toggle: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    on_select: Option<Rc<dyn Fn(SharedString, Option<SharedString>, &mut Window, &mut App)>>,
}

impl ConfigPicker {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        items: Vec<ConfigPickerItem>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            heading: None,
            items,
            value: None,
            sub_value: None,
            open: false,
            searchable: true,
            footer_panel: None,
            on_toggle: None,
            on_select: None,
        }
    }

    pub fn heading(mut self, heading: impl Into<SharedString>) -> Self {
        self.heading = Some(heading.into());
        self
    }

    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }

    pub fn sub_value(mut self, sub_value: impl Into<SharedString>) -> Self {
        self.sub_value = Some(sub_value.into());
        self
    }

    pub fn open(mut self, open: bool) -> Self {
        self.open = open;
        self
    }

    pub fn searchable(mut self, searchable: bool) -> Self {
        self.searchable = searchable;
        self
    }

    pub fn footer_panel(mut self, panel: ConfigPickerFooterPanel) -> Self {
        self.footer_panel = Some(panel);
        self
    }

    pub fn on_toggle(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_toggle = Some(Rc::new(handler));
        self
    }

    pub fn on_select(
        mut self,
        handler: impl Fn(SharedString, Option<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for ConfigPicker {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let active_item = self
            .value
            .as_ref()
            .and_then(|v| self.items.iter().find(|i| &i.id == v));
        let trigger_text: SharedString = match active_item {
            Some(item) => {
                let detail = self
                    .sub_value
                    .as_ref()
                    .and_then(|sv| item.sub_options.iter().find(|so| &so.id == sv))
                    .map(|so| so.label.clone())
                    .or_else(|| item.detail.clone());
                match (item.icon_text.as_ref(), detail) {
                    (Some(ic), Some(d)) => format!("{ic} {} {d} ⌄", item.label).into(),
                    (Some(ic), None) => format!("{ic} {} ⌄", item.label).into(),
                    (None, Some(d)) => format!("{} {d} ⌄", item.label).into(),
                    (None, None) => format!("{} ⌄", item.label).into(),
                }
            }
            None => format!("{} ⌄", self.label).into(),
        };

        let mut trigger = Button::new(a, (self.id.clone(), "trigger"), trigger_text)
            .variant(ButtonVariant::Ghost)
            .size(ControlSize::Sm);
        if let Some(cb) = self.on_toggle {
            trigger = trigger.on_click(move |ev, win, cx| cb(ev, win, cx));
        }

        let mut root = div()
            .id(self.id.clone())
            .test_support()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(trigger);

        if self.open {
            let mut panel = div()
                .w(px(288.0))
                .p(s.gap_sm())
                .rounded(a.panel_radius())
                .border_1()
                .border_color(a.palette().border.gpui())
                .bg(a.palette().raised.gpui())
                .flex()
                .flex_col()
                .gap(s.gap_sm());
            if let Some(h) = self.heading {
                panel = panel.child(Text::new(a, h).role(TextRole::Caption).muted(true));
            }
            let on_select = self.on_select;
            for item in self.items {
                let selected = self.value.as_ref() == Some(&item.id);
                let item_id = item.id.clone();
                let default_sub = item.sub_options.first().map(|so| so.id.clone());
                let mut row = div()
                    .id((self.id.clone(), item.id.clone()))
                    .px(s.inset_sm())
                    .py(s.gap_sm())
                    .rounded(a.radius())
                    .flex()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .gap(s.gap_sm())
                    .cursor_pointer()
                    .child(Text::new(a, item.label.clone()).role(TextRole::Caption).medium(selected))
                    .child(
                        Text::new(
                            a,
                            if selected {
                                "✓"
                            } else if !item.sub_options.is_empty() {
                                "›"
                            } else {
                                ""
                            },
                        )
                        .role(TextRole::Caption)
                        .muted(!selected),
                    );
                if let Some(cb) = on_select.clone() {
                    row = row.on_click(move |_, win, cx| {
                        cb(item_id.clone(), default_sub.clone(), win, cx);
                    });
                }
                panel = panel.child(row);
            }
            if let Some(footer) = self.footer_panel {
                panel = panel.child(
                    div()
                        .pt(s.gap_sm())
                        .border_t_1()
                        .border_color(a.palette().border.gpui())
                        .flex()
                        .flex_row()
                        .items_center()
                        .justify_between()
                        .child(Text::new(a, footer.label).role(TextRole::Caption))
                        .child(Text::new(a, "›").role(TextRole::Caption).muted(true)),
                );
            }
            root = root.child(panel);
        }
        root
    }
}
