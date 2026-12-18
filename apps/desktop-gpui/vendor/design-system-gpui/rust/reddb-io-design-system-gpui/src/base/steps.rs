use super::{Link, link::Navigate};
use crate::{Appearance, IconName, TextRole, TypeRole as _};
use gpui_kit::{
    App, ClickEvent, ElementId, FontWeight, InteractiveElement as _, IntoElement,
    ParentElement as _, RenderOnce, Role, SharedString, StatefulInteractiveElement as _,
    Styled as _, TestSupportExt as _, Window, base::LogicalStyledExt as _, div,
    prelude::FluentBuilder as _, px,
};
use std::rc::Rc;

/// Progress belonging to a single step, independent of its position.
#[derive(Clone, Copy, PartialEq, Eq)]
pub enum StepState {
    Complete,
    Current,
    Upcoming,
}

/// One step in an ordered trail.
pub struct StepItem {
    id: ElementId,
    label: SharedString,
    state: StepState,
    href: Option<SharedString>,
}

impl StepItem {
    /// Creates a step with its stable identity and app-owned progress state.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>, state: StepState) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            state,
            href: None,
        }
    }

    /// Links a non-current step when the trail has a navigation handler.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }
}

/// Localizable progress labels for assistive technologies.
pub struct StepLabels {
    /// Also shown next to the completed step.
    pub complete: SharedString,
    /// Announced after the current step's label.
    pub current: SharedString,
    /// Announced after an upcoming step's label.
    pub upcoming: SharedString,
}

impl Default for StepLabels {
    fn default() -> Self {
        Self {
            complete: "Completed".into(),
            current: "Current step".into(),
            upcoming: "Upcoming".into(),
        }
    }
}

/// A vertical progress trail with named steps and optional destinations.
#[derive(IntoElement)]
pub struct Steps {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    items: Vec<StepItem>,
    state_labels: StepLabels,
    navigate: Option<Navigate>,
}

impl Steps {
    /// Creates a named navigation landmark for the supplied steps.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        items: impl IntoIterator<Item = StepItem>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            items: items.into_iter().collect(),
            state_labels: StepLabels::default(),
            navigate: None,
        }
    }

    /// Receives a non-current step's destination when its link is activated.
    pub fn on_navigate(
        mut self,
        navigate: impl Fn(&str, &ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.navigate = Some(Rc::new(navigate));
        self
    }

    /// Supplies localized state labels.
    pub fn state_labels(mut self, labels: StepLabels) -> Self {
        self.state_labels = labels;
        self
    }
}

impl RenderOnce for Steps {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let colors = appearance.system.tokens.measure_colors(appearance.scheme());
        let (marker_size, _) = appearance
            .system
            .tokens
            .content_control_heights(appearance.density());
        let gap = px(appearance
            .system
            .tokens
            .choice_spacing(appearance.density())
            .gap);
        let palette = appearance.palette();
        let labels = self.state_labels;
        let navigate = self.navigate;
        let rows = self.items.into_iter().enumerate().map(|(index, item)| {
            let status = match item.state {
                StepState::Complete => &labels.complete,
                StepState::Current => &labels.current,
                StepState::Upcoming => &labels.upcoming,
            };
            let name = format!("{}, {}", item.label, status);
            let marker = div()
                .size(marker_size)
                .flex_none()
                .flex()
                .items_center()
                .justify_center()
                .rounded_full()
                .border_1()
                .border_color(colors.muted_surface.gpui())
                .type_role(appearance, appearance.label_role())
                .child(if item.state == StepState::Complete {
                    IconName::check(appearance.text_size(TextRole::Caption)).into_any_element()
                } else {
                    (index + 1).to_string().into_any_element()
                });
            let content = div()
                .min_w_0()
                .flex()
                .flex_row_dir(cx)
                .items_center()
                .gap(gap)
                .child(marker)
                .child(
                    div()
                        .min_w_0()
                        .flex()
                        .flex_wrap()
                        .gap(gap)
                        .child(
                            div()
                                .min_w_0()
                                .when(item.state == StepState::Current, |label| {
                                    label.font_weight(FontWeight::MEDIUM)
                                })
                                .child(item.label),
                        )
                        .when(item.state == StepState::Complete, |label| {
                            label
                                .child(div().text_color(palette.muted.gpui()).child(status.clone()))
                        }),
                );
            if let (false, Some(href), Some(navigate)) =
                (item.state == StepState::Current, item.href, &navigate)
            {
                let navigate = Rc::clone(navigate);
                div()
                    .id((item.id.clone(), "item"))
                    .role(Role::ListItem)
                    .aria_position_in_set(index + 1)
                    .child(
                        Link::new(
                            appearance,
                            item.id,
                            name,
                            href,
                            move |href, event, window, cx| navigate(href, event, window, cx),
                        )
                        .content(content),
                    )
                    .into_any_element()
            } else {
                div()
                    .id(item.id)
                    .test_support()
                    .role(Role::ListItem)
                    .aria_position_in_set(index + 1)
                    .aria_label(name)
                    .child(content)
                    .into_any_element()
            }
        });
        div()
            .id(self.id)
            .test_support()
            .role(Role::Navigation)
            .aria_label(self.label)
            .w_full()
            .min_w_0()
            .font_family(appearance.sans_family())
            .text_color(palette.ink.gpui())
            .type_role(appearance, TextRole::Body)
            .child(
                div()
                    .id("step-list")
                    .role(Role::List)
                    .flex()
                    .flex_col()
                    .items_start()
                    .gap(appearance.spatial().gap_md())
                    .children(rows),
            )
    }
}
