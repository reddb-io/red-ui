use super::{Calendar, CalendarOptions, Date, DateRange, Popover, RangeCalendar};
use crate::{Appearance, TextRole};
use gpui_kit::{
    App, ElementId, InteractiveElement as _, IntoElement, ParentElement as _, RenderOnce, Role,
    SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window, div,
    prelude::FluentBuilder as _,
};
use std::rc::Rc;

type Change = Rc<dyn Fn(&Date, &mut Window, &mut App)>;
type OpenChange = Rc<dyn Fn(&bool, &mut Window, &mut App)>;

/// A date value and a named calendar popover.
#[derive(IntoElement)]
pub struct DatePicker {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    calendar_label: SharedString,
    trigger_label: SharedString,
    placeholder: SharedString,
    value: Option<Option<Date>>,
    open: Option<bool>,
    on_open_change: Option<OpenChange>,
    options: CalendarOptions,
    on_change: Option<Change>,
}

impl DatePicker {
    /// Creates a picker with a visible field label, an open button and a named calendar.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        trigger_label: impl Into<SharedString>,
        calendar_label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            trigger_label: trigger_label.into(),
            calendar_label: calendar_label.into(),
            placeholder: "—".into(),
            value: None,
            open: None,
            on_open_change: None,
            options: CalendarOptions::default(),
            on_change: None,
        }
    }

    /// Supplies the current civil date. The application owns persistence.
    pub fn value(mut self, value: Option<Date>) -> Self {
        self.value = Some(value);
        self
    }

    /// Controls whether the calendar is visible. Omitting this uses local open state.
    pub fn open(mut self, open: bool) -> Self {
        self.open = Some(open);
        self
    }

    /// Reports opening and dismissal, including dismissal after a date is picked.
    pub fn on_open_change(
        mut self,
        change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_open_change = Some(Rc::new(change));
        self
    }

    /// Supplies the text to display while no date has been selected.
    pub fn placeholder(mut self, label: impl Into<SharedString>) -> Self {
        self.placeholder = label.into();
        self
    }

    /// Sets localization, bounds and other date availability.
    pub fn options(mut self, options: CalendarOptions) -> Self {
        self.options = options;
        self
    }

    /// Reports the chosen date and closes the calendar. Store the date in the owning view.
    pub fn on_change(mut self, change: impl Fn(&Date, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(change));
        self
    }
}

impl RenderOnce for DatePicker {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = self.appearance.clone();
        let stored =
            window.use_keyed_state((self.id.clone(), "selected-date"), cx, |_, _| None::<Date>);
        let current = self.value.unwrap_or(*stored.read(cx));
        let uncontrolled = self.value.is_none();
        let selected = current
            .map(self.options.labels.day_label)
            .unwrap_or(self.placeholder);
        let calendar_id = ElementId::from((self.id.clone(), "calendar"));
        let popup_id = ElementId::from((self.id.clone(), "picker"));
        let popup_appearance = appearance.clone();
        div()
            .flex()
            .flex_col()
            .items_start()
            .max_w_full()
            .gap(appearance.spatial().gap_md())
            .font_family(appearance.sans_family())
            .child(appearance.text(TextRole::Caption).child(self.label))
            .child(
                appearance
                    .text(TextRole::Body)
                    .id((self.id, "value"))
                    .test_support()
                    .role(Role::Status)
                    .aria_label(selected.clone())
                    .when_some(current, |status, date| status.aria_value(date.to_string()))
                    .child(selected),
            )
            .child(
                Popover::new(
                    &appearance,
                    popup_id,
                    self.trigger_label,
                    self.calendar_label.clone(),
                )
                .disabled(self.options.disabled)
                .when_some(self.open, |popup, open| popup.open(open))
                .when_some(self.on_open_change, |popup, change| {
                    popup.on_open_change(move |open, window, cx| change(open, window, cx))
                })
                .content(move |panel, _, _| {
                    let change = self.on_change;
                    Calendar::new(&popup_appearance, calendar_id, self.calendar_label)
                        .value(current)
                        .options(self.options)
                        .in_picker()
                        .on_change(move |value, window, cx| {
                            if let Some(value) = value {
                                if uncontrolled {
                                    stored.update(cx, |stored, cx| {
                                        *stored = Some(*value);
                                        cx.notify();
                                    });
                                }
                                if let Some(change) = &change {
                                    change(value, window, cx);
                                }
                                panel.dismiss(window, cx);
                            }
                        })
                }),
            )
    }
}

/// A labeled date range field with a calendar popover. The caller can control
/// the range or let the picker retain it. Completing both bounds dismisses the popover.
#[derive(IntoElement)]
pub struct DateRangePicker {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    placeholder: SharedString,
    value: Option<DateRange>,
    options: CalendarOptions,
    on_change: Option<Rc<dyn Fn(&DateRange, &mut Window, &mut App)>>,
}
impl DateRangePicker {
    pub fn new(a: &Appearance, id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            appearance: a.clone(),
            id: id.into(),
            label: label.into(),
            placeholder: "—".into(),
            value: None,
            options: CalendarOptions::default(),
            on_change: None,
        }
    }
    pub fn value(mut self, value: DateRange) -> Self {
        self.value = Some(value);
        self
    }
    pub fn options(mut self, options: CalendarOptions) -> Self {
        self.options = options;
        self
    }
    pub fn placeholder(mut self, text: impl Into<SharedString>) -> Self {
        self.placeholder = text.into();
        self
    }
    /// Reports the first bound immediately, then both bounds on completion.
    pub fn on_change(mut self, f: impl Fn(&DateRange, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(f));
        self
    }
}
impl RenderOnce for DateRangePicker {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = self.appearance;
        let stored =
            window.use_keyed_state((self.id.clone(), "range"), cx, |_, _| DateRange::default());
        let current = self.value.unwrap_or(*stored.read(cx));
        let day = &self.options.labels.day_label;
        let text = match (current.start, current.end) {
            (Some(start), Some(end)) => format!("{} – {}", day(start), day(end)).into(),
            (Some(start), None) => format!("{} – …", day(start)).into(),
            _ => self.placeholder,
        };
        let popup = Popover::new(&a, (self.id.clone(), "picker"), text, self.label.clone())
            .disabled(self.options.disabled);
        let group = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Group)
            .aria_label(self.label.clone())
            .flex()
            .flex_col()
            .items_start()
            .max_w_full()
            .gap(a.spatial().gap_md())
            .child(a.text(TextRole::Caption).child(self.label.clone()));
        group.child(popup.content(move |panel, _, _| {
            RangeCalendar::new(&a, (self.id, "calendar"), self.label)
                .options(self.options)
                .value(current)
                .on_change(move |range, window, cx| {
                    if self.value.is_none() {
                        stored.update(cx, |stored, cx| {
                            *stored = *range;
                            cx.notify();
                        });
                    }
                    if let Some(change) = &self.on_change {
                        change(range, window, cx);
                    }
                    if range.start.is_some() && range.end.is_some() {
                        panel.dismiss(window, cx);
                    }
                })
        }))
    }
}
