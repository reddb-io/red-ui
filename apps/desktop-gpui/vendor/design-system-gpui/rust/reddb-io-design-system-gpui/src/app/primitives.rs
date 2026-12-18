use crate::base::{
    Badge, Button, ButtonVariant, Card, Meter, Text, Tone, feedback, status_dot,
};
use crate::{Appearance, ControlSize, IconName, TextRole};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px,
};
use std::rc::Rc;

/// Top-of-page heading bar with optional eyebrow, title, description, and trailing actions.
#[derive(IntoElement)]
pub struct PageHeading {
    appearance: Appearance,
    eyebrow: Option<SharedString>,
    title: SharedString,
    description: Option<SharedString>,
    actions: crate::Children,
}

impl PageHeading {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            eyebrow: None,
            title: title.into(),
            description: None,
            actions: crate::Children::new(),
        }
    }

    pub fn eyebrow(mut self, eyebrow: impl Into<SharedString>) -> Self {
        self.eyebrow = Some(eyebrow.into());
        self
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Build commands at the standard page size even inside a compact shell.
    pub fn action_with<E: IntoElement>(self, build: impl FnOnce(&Appearance) -> E) -> Self {
        let controls = self.appearance.form_controls();
        self.action(build(&controls))
    }

    pub fn action(mut self, element: impl IntoElement) -> Self {
        self.actions.push(element.into_any_element());
        self
    }
}

impl RenderOnce for PageHeading {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut copy = div().flex_1().min_w_0().flex().flex_col().gap(s.gap_sm());
        if let Some(eyebrow) = self.eyebrow {
            copy = copy.child(Text::new(a, eyebrow).role(TextRole::Caption).muted(true).medium(true));
        }
        copy = copy.child(Text::new(a, self.title).role(TextRole::Title).medium(true));
        if let Some(desc) = self.description {
            copy = copy.child(Text::new(a, desc).role(TextRole::Body).muted(true));
        }

        let mut row = div()
            .w_full()
            .min_w_0()
            .pb(s.inset_md())
            .border_b_1()
            .border_color(a.palette().border.gpui())
            .flex()
            .flex_row()
            .items_end()
            .justify_between()
            .gap(s.gap_md())
            .child(copy);

        if !self.actions.is_empty() {
            row = row.child(
                div()
                    .flex_none()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .children(self.actions),
            );
        }
        row
    }
}

/// Compact header strip inside cards and workspace panels.
#[derive(IntoElement)]
pub struct CardHeading {
    appearance: Appearance,
    title: SharedString,
    description: Option<SharedString>,
    trailing: Option<AnyElement>,
}

impl CardHeading {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            description: None,
            trailing: None,
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn trailing(mut self, element: impl IntoElement) -> Self {
        self.trailing = Some(element.into_any_element());
        self
    }
}

impl RenderOnce for CardHeading {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut copy = div().flex_1().min_w_0().flex().flex_col().gap(s.gap_sm());
        copy = copy.child(Text::new(a, self.title).role(TextRole::Heading).medium(true));
        if let Some(desc) = self.description {
            copy = copy.child(Text::new(a, desc).role(TextRole::Caption).muted(true));
        }
        let mut row = div()
            .w_full()
            .min_w_0()
            .flex()
            .flex_row()
            .items_start()
            .justify_between()
            .gap(s.gap_md())
            .child(copy);
        if let Some(trailing) = self.trailing {
            row = row.child(div().flex_none().child(trailing));
        }
        row
    }
}

/// Compact rounded semantic pill tag for filters, statuses, and metadata.
#[derive(IntoElement)]
pub struct Pill {
    appearance: Appearance,
    label: SharedString,
    tone: Tone,
}

impl Pill {
    pub fn new(appearance: &Appearance, label: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            label: label.into(),
            tone: Tone::Neutral,
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

impl RenderOnce for Pill {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let c = feedback::colors(a, self.tone);
        let bg = if matches!(self.tone, Tone::Neutral) {
            a.palette().sunken
        } else {
            c.surface
        };
        let border = if matches!(self.tone, Tone::Neutral) {
            a.palette().border
        } else {
            c.border
        };
        div()
            .px(s.inset_sm())
            .py(px(2.))
            .rounded_full()
            .border_1()
            .border_color(border.gpui())
            .bg(bg.gpui())
            .flex()
            .flex_row()
            .items_center()
            .child(
                a.text(TextRole::Caption)
                    .font_family(a.sans_family())
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(c.foreground.gpui())
                    .child(self.label),
            )
    }
}

/// Node/service badge combining live status indicator, identifier, and optional role.
#[derive(IntoElement)]
pub struct NodeBadge {
    appearance: Appearance,
    id: ElementId,
    name: SharedString,
    role: Option<SharedString>,
    tone: Tone,
}

impl NodeBadge {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        name: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            name: name.into(),
            role: None,
            // Until a reading arrives, the node's state is unknown.
            tone: Tone::Neutral,
        }
    }

    pub fn role_label(mut self, role: impl Into<SharedString>) -> Self {
        self.role = Some(role.into());
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

impl RenderOnce for NodeBadge {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div()
            .px(s.inset_sm())
            .py(px(3.))
            .rounded(a.radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().raised.gpui())
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(status_dot(a, self.tone))
            .child(Text::new(a, self.name).role(TextRole::Code));
        if let Some(role) = self.role {
            row = row.child(Badge::new(a, (self.id, "role"), role));
        }
        row
    }
}

/// Canonical application list row with leading slot, title/subtitle, and trailing slot.
#[derive(IntoElement)]
pub struct ListRow {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    subtitle: Option<SharedString>,
    selected: bool,
    leading: Option<AnyElement>,
    trailing: Option<AnyElement>,
    on_click: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl ListRow {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            subtitle: None,
            selected: false,
            leading: None,
            trailing: None,
            on_click: None,
        }
    }

    pub fn subtitle(mut self, subtitle: impl Into<SharedString>) -> Self {
        self.subtitle = Some(subtitle.into());
        self
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }

    pub fn leading(mut self, element: impl IntoElement) -> Self {
        self.leading = Some(element.into_any_element());
        self
    }

    pub fn trailing(mut self, element: impl IntoElement) -> Self {
        self.trailing = Some(element.into_any_element());
        self
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for ListRow {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let mut copy = div().flex_1().min_w_0().flex().flex_col().gap(px(2.));
        copy = copy.child(Text::new(a, self.title.clone()).role(TextRole::Body).medium(true));
        if let Some(sub) = self.subtitle {
            copy = copy.child(Text::new(a, sub).role(TextRole::Caption).muted(true));
        }

        let mut row = div()
            .id(self.id)
            .test_support()
            .role(Role::ListItem)
            .aria_label(self.title)
            .w_full()
            .min_w_0()
            .px(s.inset_md())
            .py(s.inset_sm())
            .rounded(a.radius())
            .bg(if self.selected {
                p.sunken.gpui()
            } else {
                p.canvas.gpui()
            })
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_md());

        if let Some(leading) = self.leading {
            row = row.child(div().flex_none().child(leading));
        }
        row = row.child(copy);
        if let Some(trailing) = self.trailing {
            row = row.child(div().flex_none().child(trailing));
        }
        if let Some(cb) = self.on_click {
            row = row
                .cursor_pointer()
                .hover(|st| st.bg(p.sunken.gpui()))
                .on_click(move |ev, win, cx| cb(ev, win, cx));
        }
        row
    }
}

/// Two-column settings row pairing label/description on the left with a control on the right.
#[derive(IntoElement)]
pub struct SettingsRow {
    appearance: Appearance,
    label: SharedString,
    description: Option<SharedString>,
    control: Option<AnyElement>,
}

impl SettingsRow {
    pub fn new(appearance: &Appearance, label: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            label: label.into(),
            description: None,
            control: None,
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn control(mut self, element: impl IntoElement) -> Self {
        self.control = Some(element.into_any_element());
        self
    }
}

impl RenderOnce for SettingsRow {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut copy = div().flex_1().min_w_0().flex().flex_col().gap(px(2.));
        copy = copy.child(Text::new(a, self.label).role(TextRole::Body).medium(true));
        if let Some(desc) = self.description {
            copy = copy.child(Text::new(a, desc).role(TextRole::Caption).muted(true));
        }
        let mut row = div()
            .w_full()
            .min_w_0()
            .py(s.inset_sm())
            .border_b_1()
            .border_color(a.palette().border.gpui())
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_lg())
            .child(copy);
        if let Some(control) = self.control {
            row = row.child(div().flex_none().child(control));
        }
        row
    }
}

/// Dense tabular-nums telemetry readout row with label, value, and optional delta.
#[derive(IntoElement)]
pub struct TelemetryRow {
    appearance: Appearance,
    label: SharedString,
    value: SharedString,
    delta: Option<SharedString>,
    tone: Tone,
}

impl TelemetryRow {
    pub fn new(
        appearance: &Appearance,
        label: impl Into<SharedString>,
        value: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            label: label.into(),
            value: value.into(),
            delta: None,
            tone: Tone::Neutral,
        }
    }

    pub fn delta(mut self, delta: impl Into<SharedString>, tone: Tone) -> Self {
        self.delta = Some(delta.into());
        self.tone = tone;
        self
    }
}

impl RenderOnce for TelemetryRow {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut right = div()
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(Text::new(a, self.value).role(TextRole::Code).medium(true));
        if let Some(delta) = self.delta {
            right = right.child(Pill::new(a, delta).tone(self.tone));
        }
        div()
            .w_full()
            .py(s.gap_sm())
            .border_b_1()
            .border_color(a.palette().border.gpui())
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_md())
            .child(Text::new(a, self.label).role(TextRole::Caption).muted(true))
            .child(right)
    }
}

/// Resource quota usage meter pairing label, used/limit readout, and semantic `Meter`.
#[derive(IntoElement)]
pub struct UsageMeter {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    used: f64,
    limit: f64,
    summary: Option<SharedString>,
}

impl UsageMeter {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        used: f64,
        limit: f64,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            used,
            limit,
            summary: None,
        }
    }

    pub fn summary(mut self, summary: impl Into<SharedString>) -> Self {
        self.summary = Some(summary.into());
        self
    }
}

struct UsageReading {
    /// What the bar fills, from 0 to 100.
    filled: f64,
    /// What the readout says, which may pass 100%.
    summary: String,
    tone: Tone,
}

fn usage_reading(used: f64, limit: f64) -> UsageReading {
    if !used.is_finite() || !limit.is_finite() || limit <= 0.0 {
        return UsageReading { filled: 0.0, summary: "—".into(), tone: Tone::Neutral };
    }
    let percent = used / limit * 100.0;
    UsageReading {
        filled: percent.clamp(0.0, 100.0),
        summary: format!("{percent:.0}%"),
        tone: if percent >= 90.0 {
            Tone::Danger
        } else if percent >= 75.0 {
            Tone::Warning
        } else {
            Tone::Success
        },
    }
}

#[cfg(test)]
mod usage_tests {
    use super::*;

    #[test]
    fn usage_past_the_limit_is_said_and_a_missing_limit_is_not_an_alarm() {
        let over = usage_reading(120.0, 100.0);
        assert_eq!((over.summary.as_str(), over.filled), ("120%", 100.0));
        assert!(matches!(over.tone, Tone::Danger));
        let none = usage_reading(5.0, 0.0);
        assert_eq!((none.summary.as_str(), none.filled), ("—", 0.0));
        assert!(matches!(none.tone, Tone::Neutral));
    }
}

impl RenderOnce for UsageMeter {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let usage = usage_reading(self.used, self.limit);
        let summary = self.summary.unwrap_or_else(|| usage.summary.into());
        let summary_aria = summary.clone();
        div()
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
                    .child(Text::new(a, self.label.clone()).role(TextRole::Caption).medium(true))
                    .child(Text::new(a, summary).role(TextRole::Code).muted(true)),
            )
            .child(
                Meter::new(a, self.id, self.label, usage.filled)
                    .tone(usage.tone)
                    .label_hidden(true)
                    .value_hidden(true)
                    .format_value(move |_| summary_aria.clone()),
            )
    }
}

/// Workflow phase header summarizing stage title, status, and concise metric.
#[derive(IntoElement)]
pub struct PhaseSummary {
    appearance: Appearance,
    phase: SharedString,
    status: SharedString,
    tone: Tone,
    detail: Option<SharedString>,
}

impl PhaseSummary {
    pub fn new(
        appearance: &Appearance,
        phase: impl Into<SharedString>,
        status: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            phase: phase.into(),
            status: status.into(),
            tone: Tone::Info,
            detail: None,
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn detail(mut self, detail: impl Into<SharedString>) -> Self {
        self.detail = Some(detail.into());
        self
    }
}

impl RenderOnce for PhaseSummary {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let header = div()
            .w_full()
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_sm())
            .child(Text::new(a, self.phase).role(TextRole::Heading).medium(true))
            .child(Pill::new(a, self.status).tone(self.tone));
        let mut body = div().w_full().flex().flex_col().gap(s.gap_sm()).child(header);
        if let Some(detail) = self.detail {
            body = body.child(Text::new(a, detail).role(TextRole::Caption).muted(true));
        }
        Card::new(a).child(body)
    }
}

/// Full-pane outcome screen for completion, failure, or blocked states.
#[derive(IntoElement)]
pub struct OutcomeScreen {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    summary: SharedString,
    tone: Tone,
    actions: crate::Children,
}

impl OutcomeScreen {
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
            tone: Tone::Success,
            actions: crate::Children::new(),
        }
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn action(mut self, element: impl IntoElement) -> Self {
        self.actions.push(element.into_any_element());
        self
    }
}

impl RenderOnce for OutcomeScreen {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let icon = match self.tone {
            Tone::Success => IconName::Play,
            Tone::Danger => IconName::Plug,
            _ => IconName::Database,
        };
        let mut inner = div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.title.clone())
            .w_full()
            .p(s.inset_lg())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(a.palette().border.gpui())
            .bg(a.palette().raised.gpui())
            .flex()
            .flex_col()
            .items_center()
            .gap(s.gap_md())
            .child(icon.render(s.icon_size_lg()))
            .child(Text::new(a, self.title).role(TextRole::Title).medium(true))
            .child(Text::new(a, self.summary).role(TextRole::Body).muted(true));

        if !self.actions.is_empty() {
            inner = inner.child(
                div()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .children(self.actions),
            );
        }
        inner
    }
}

/// Recoverable error boundary panel with diagnostic message and retry button.
#[derive(IntoElement)]
pub struct ErrorBoundary {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    message: SharedString,
    on_retry: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl ErrorBoundary {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        message: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: "Something went wrong".into(),
            message: message.into(),
            on_retry: None,
        }
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = title.into();
        self
    }

    pub fn on_retry(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_retry = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for ErrorBoundary {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let c = feedback::colors(a, Tone::Danger);
        let mut box_el = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Alert)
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
            .child(Text::new(a, self.message).role(TextRole::Code));

        if let Some(retry) = self.on_retry {
            box_el = box_el.child(
                Button::new(a, (self.id, "retry"), "Retry")
                    .variant(ButtonVariant::Secondary)
                    .size(ControlSize::Sm)
                    .on_click(move |ev, win, cx| retry(ev, win, cx)),
            );
        }
        box_el
    }
}

/// Framed action panel pairing heading, explanatory copy, and explicit action trigger(s).
#[derive(IntoElement)]
pub struct ActionPanel {
    appearance: Appearance,
    title: SharedString,
    description: SharedString,
    actions: crate::Children,
}

impl ActionPanel {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        description: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            description: description.into(),
            actions: crate::Children::new(),
        }
    }

    pub fn action(mut self, element: impl IntoElement) -> Self {
        self.actions.push(element.into_any_element());
        self
    }
}

impl RenderOnce for ActionPanel {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut row = div()
            .w_full()
            .flex()
            .flex_row()
            .items_center()
            .justify_between()
            .gap(s.gap_md())
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .gap(s.gap_sm())
                    .child(Text::new(a, self.title).role(TextRole::Heading).medium(true))
                    .child(Text::new(a, self.description).role(TextRole::Caption).muted(true)),
            );
        if !self.actions.is_empty() {
            row = row.child(
                div()
                    .flex_none()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_sm())
                    .children(self.actions),
            );
        }
        Card::new(a).child(row)
    }
}
