use crate::{
    Appearance, ButtonStyle, TextRole, TypeRole as _,
    base::{CalendarOptions, ControlGroup, DateRange, Field, Popover, RangeCalendar, Tooltip},
};
pub use gpui_kit::component::time_field::HourCycle;
use gpui_kit::{
    AppContext as _, Context, ElementId, Entity, EventEmitter, FocusHandle,
    InteractiveElement as _, IntoElement, ParentElement as _, Render, SharedString,
    StatefulInteractiveElement as _, Styled as _, Subscription, TestSupportExt as _, Window,
    component::{
        Icon, Sizable as _, Size,
        button::{Button, ButtonVariants as _},
        time_field::{TimeField, TimeFieldState, TimePrecision},
    },
    div,
    prelude::FluentBuilder as _,
};
use jiff::{
    Span, Timestamp,
    civil::{Date, DateTime, Time},
};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PeriodPreset {
    Last15Minutes,
    LastHour,
    Last6Hours,
    Last24Hours,
    Last3Days,
    Last7Days,
    Last14Days,
    Last30Days,
    Last12Months,
    Today,
    Yesterday,
    WeekToDate,
    MonthToDate,
    PreviousWeek,
    PreviousMonth,
    QuarterToDate,
    PreviousQuarter,
}

impl PeriodPreset {
    fn quick_label(self) -> Option<&'static str> {
        use PeriodPreset::*;
        match self {
            Last15Minutes => Some("15m"),
            LastHour => Some("1h"),
            Last6Hours => Some("6h"),
            Last24Hours => Some("24h"),
            Last3Days => Some("3d"),
            Last7Days => Some("7d"),
            Last14Days => Some("14d"),
            Last30Days => Some("30d"),
            Last12Months => Some("12m"),
            _ => None,
        }
    }
}

/// Wire identifiers also used by the web Data Kit.
pub const PERIOD_PRESETS: &[(PeriodPreset, &str, &str)] = &[
    (PeriodPreset::Last15Minutes, "last_15min", "Last 15 minutes"),
    (PeriodPreset::LastHour, "last_1h", "Last hour"),
    (PeriodPreset::Last6Hours, "last_6h", "Last 6 hours"),
    (PeriodPreset::Last24Hours, "last_24h", "Last 24 hours"),
    (PeriodPreset::Last3Days, "last_3d", "Last 3 days"),
    (PeriodPreset::Last7Days, "last_7d", "Last 7 days"),
    (PeriodPreset::Last14Days, "last_14d", "Last 14 days"),
    (PeriodPreset::Last30Days, "last_30d", "Last 30 days"),
    (PeriodPreset::Last12Months, "last_12m", "Last 12 months"),
    (PeriodPreset::Today, "today", "Today"),
    (PeriodPreset::Yesterday, "yesterday", "Yesterday"),
    (PeriodPreset::WeekToDate, "this_week", "Week to date"),
    (PeriodPreset::MonthToDate, "this_month", "Month to date"),
    (PeriodPreset::PreviousWeek, "last_week", "Previous week"),
    (PeriodPreset::PreviousMonth, "last_month", "Previous month"),
    (
        PeriodPreset::QuarterToDate,
        "this_quarter",
        "Quarter to date",
    ),
    (
        PeriodPreset::PreviousQuarter,
        "last_quarter",
        "Previous quarter",
    ),
];
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DashboardPeriod {
    Preset(PeriodPreset),
    Custom {
        start: Date,
        end: Date,
    },
    /// Inclusive first and last local minute, interpreted in the reporting zone.
    Minutes {
        start: DateTime,
        end: DateTime,
    },
}

impl DashboardPeriod {
    /// Half-open UTC query bounds. Custom start and end are inclusive civil dates.
    pub fn resolve(
        self,
        now: Timestamp,
        zone: &str,
    ) -> Result<(Timestamp, Timestamp), Box<dyn std::error::Error>> {
        let local = now.in_tz(zone)?;
        let today = local.date();
        let midnight = |d: Date| d.in_tz(zone).map(|z| z.timestamp());
        let preset = match self {
            Self::Custom { start, end } => {
                if start > end {
                    return Err("period ends before its start".into());
                }
                return Ok((midnight(start)?, midnight(end.tomorrow()?)?));
            }
            Self::Minutes { start, end } => {
                let minute = |dt: DateTime| -> Result<Timestamp, Box<dyn std::error::Error>> {
                    if dt.second() != 0 || dt.subsec_nanosecond() != 0 {
                        return Err("Expected a whole minute".into());
                    }
                    let zoned = dt.in_tz(zone)?;
                    if zoned.datetime() != dt {
                        return Err("This time does not exist in the report time zone".into());
                    }
                    Ok(zoned.timestamp())
                };
                let from = minute(start)?;
                let last = minute(end)?;
                if last < from {
                    return Err("End time must follow start time".into());
                }
                return Ok((from, last.checked_add(Span::new().minutes(1))?));
            }
            Self::Preset(preset) => preset,
        };
        let rolling = |span: Span| {
            local
                .checked_sub(span)
                .map(|start| (start.timestamp(), now))
        };
        let quarter = || Date::new(today.year(), 1 + (today.month() - 1) / 3 * 3, 1);
        use PeriodPreset::*;
        Ok(match preset {
            Last15Minutes => rolling(Span::new().minutes(15))?,
            LastHour => rolling(Span::new().hours(1))?,
            Last6Hours => rolling(Span::new().hours(6))?,
            Last24Hours => rolling(Span::new().hours(24))?,
            Last3Days => rolling(Span::new().days(3))?,
            Last7Days => rolling(Span::new().days(7))?,
            Last14Days => rolling(Span::new().days(14))?,
            Last30Days => rolling(Span::new().days(30))?,
            Last12Months => rolling(Span::new().months(12))?,
            Today => (midnight(today)?, now),
            Yesterday => (midnight(today.yesterday()?)?, midnight(today)?),
            WeekToDate | PreviousWeek => {
                let monday =
                    today.checked_sub(Span::new().days(today.weekday().to_monday_zero_offset()))?;
                if preset == WeekToDate {
                    return Ok((midnight(monday)?, now));
                }
                (
                    midnight(monday.checked_sub(Span::new().weeks(1))?)?,
                    midnight(monday)?,
                )
            }
            MonthToDate | PreviousMonth => {
                let month = Date::new(today.year(), today.month(), 1)?;
                if preset == MonthToDate {
                    return Ok((midnight(month)?, now));
                }
                (
                    midnight(month.checked_sub(Span::new().months(1))?)?,
                    midnight(month)?,
                )
            }
            QuarterToDate => (midnight(quarter()?)?, now),
            PreviousQuarter => {
                let start = quarter()?;
                (
                    midnight(start.checked_sub(Span::new().months(3))?)?,
                    midnight(start)?,
                )
            }
        })
    }
}

/// Native period field. A partial range stays local until the second day is chosen.
pub struct DashboardPeriodFilter {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    options: Vec<(PeriodPreset, SharedString)>,
    selected: Option<DashboardPeriod>,
    draft: DateRange,
    open: bool,
    reference: Option<Date>,
    shortcuts_beside: bool,
    more_open: bool,
    minute_precision: bool,
    hour_cycle: HourCycle,
    time_inputs: Option<[(Entity<TimeFieldState>, Subscription); 2]>,
    time_error: Option<String>,
    clock: Option<Timestamp>,
    zone: SharedString,
    trigger: FocusHandle,
}

impl EventEmitter<Option<DashboardPeriod>> for DashboardPeriodFilter {}
impl DashboardPeriodFilter {
    pub fn new(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        options: Vec<(PeriodPreset, SharedString)>,
        reference: Option<Date>,
        _: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        Self {
            appearance: a.clone(),
            id: id.into(),
            label: label.into(),
            options,
            reference,
            shortcuts_beside: false,
            more_open: false,
            minute_precision: false,
            hour_cycle: HourCycle::H23,
            time_inputs: None,
            time_error: None,
            clock: None,
            zone: "UTC".into(),
            selected: None,
            draft: DateRange::default(),
            open: false,
            trigger: cx.focus_handle(),
        }
    }
    /// Places period shortcuts beside both months when the window has room.
    /// By default they wrap below the calendar.
    pub fn shortcuts_beside(mut self, beside: bool) -> Self {
        self.shortcuts_beside = beside;
        self
    }

    /// Enables editable start and end times to the minute, inclusive through the last minute.
    /// Without this option manual selections cover whole civil days.
    pub fn with_time(mut self, enabled: bool) -> Self {
        self.minute_precision = enabled;
        self
    }

    /// Initial display format for both endpoints. Users can switch it inside the picker.
    /// The default is a 24-hour clock and the reporting interval is independent of this choice.
    pub fn hour_cycle(mut self, cycle: HourCycle) -> Self {
        self.hour_cycle = cycle;
        self
    }

    fn change_cycle(&mut self, cycle: HourCycle, window: &mut Window, cx: &mut Context<Self>) {
        self.hour_cycle = cycle;
        if let Some(editors) = &self.time_inputs {
            for (editor, _) in editors {
                editor.update(cx, |state, cx| state.set_hour_cycle(cycle, window, cx));
            }
        }
        cx.notify();
    }

    fn open_times(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.time_error = None;
        if !self.minute_precision {
            return;
        }
        let mut times = [Time::MIN, TimePrecision::Minute.truncate(Time::MAX)];
        if let Some(DashboardPeriod::Minutes { start, end }) = self.selected {
            times = [start.time(), end.time()];
        } else if let Some(p @ DashboardPeriod::Preset(_)) = self.selected
            && let Ok((from, to)) = p.resolve(self.clock.unwrap_or_else(Timestamp::now), &self.zone)
            && from < to
            && let Ok(last) = to.checked_sub(Span::new().nanoseconds(1))
            && let (Ok(a), Ok(b)) = (from.in_tz(&self.zone), last.in_tz(&self.zone))
        {
            times = [a.time(), b.time()];
        }
        self.time_inputs = Some(times.map(|time| {
            let editor = cx.new(|cx| {
                let mut state = TimeFieldState::new(window, cx).hour_cycle(self.hour_cycle);
                state.set_time(time, window, cx);
                state
            });
            let subscription = cx.subscribe_in(&editor, window, |v, _, _, _, cx| {
                if v.open {
                    v.publish_minutes(cx);
                }
            });
            (editor, subscription)
        }));
    }

    fn publish_minutes(&mut self, cx: &mut Context<Self>) {
        self.time_error = None;
        if let (Some(start), Some(end), Some(editors)) =
            (self.draft.start, self.draft.end, &self.time_inputs)
        {
            let period = DashboardPeriod::Minutes {
                start: start.to_datetime(editors[0].0.read(cx).time()),
                end: end.to_datetime(editors[1].0.read(cx).time()),
            };
            match period.resolve(self.clock.unwrap_or_else(Timestamp::now), &self.zone) {
                Ok(_) if self.selected != Some(period) => {
                    self.selected = Some(period);
                    cx.emit(self.selected);
                }
                Ok(_) => {}
                Err(e) => self.time_error = Some(e.to_string()),
            }
        }
        cx.notify();
    }

    /// Uses the report zone and optional frozen clock for the calendar preview.
    pub fn report_clock(mut self, now: Option<Timestamp>, zone: impl Into<SharedString>) -> Self {
        self.clock = now;
        self.zone = zone.into();
        self
    }

    fn calendar_range(&self) -> Option<DateRange> {
        let period = self.selected?;
        if let DashboardPeriod::Minutes { start, end } = period {
            return Some(DateRange::between(start.date(), end.date()));
        }
        if let DashboardPeriod::Custom { start, end } = period {
            return Some(DateRange::between(start, end));
        }
        let (from, to) = period
            .resolve(self.clock.unwrap_or_else(Timestamp::now), &self.zone)
            .ok()?;
        if from >= to {
            return None;
        }
        let last = to.checked_sub(Span::new().nanoseconds(1)).ok()?;
        Some(DateRange::between(
            from.in_tz(&self.zone).ok()?.date(),
            last.in_tz(&self.zone).ok()?.date(),
        ))
    }

    pub fn value(&self) -> Option<DashboardPeriod> {
        self.selected
    }
    /// Restores a saved query without emitting a user action.
    pub fn set_value(
        &mut self,
        value: Option<DashboardPeriod>,
        _: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.selected = value;
        self.open = false;
        cx.notify();
    }
    fn commit(
        &mut self,
        value: Option<DashboardPeriod>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.set_value(value, window, cx);
        cx.emit(value);
    }
    fn summary(&self) -> SharedString {
        match self.selected {
            None => "Entire period".into(),
            Some(DashboardPeriod::Custom { start, end }) if start == end => {
                start.to_string().into()
            }
            Some(DashboardPeriod::Custom { start, end }) => format!("{start} – {end}").into(),
            Some(DashboardPeriod::Minutes { start, end }) => {
                let fmt = TimePrecision::Minute.format(self.hour_cycle);
                format!(
                    "{} {} – {} {}",
                    start.date(),
                    start.strftime(fmt),
                    end.date(),
                    end.strftime(fmt)
                )
                .into()
            }
            Some(DashboardPeriod::Preset(preset)) => self
                .options
                .iter()
                .find(|(p, _)| *p == preset)
                .map(|(_, label)| label.clone())
                .unwrap_or_else(|| preset_entry(preset).2.into()),
        }
    }
    fn choose(&mut self, range: DateRange, window: &mut Window, cx: &mut Context<Self>) {
        self.draft = range;
        if let (Some(start), Some(end)) = (range.start, range.end) {
            if self.minute_precision {
                self.publish_minutes(cx);
            } else {
                self.commit(Some(DashboardPeriod::Custom { start, end }), window, cx);
            }
        } else {
            cx.notify();
        }
    }
}
fn preset_entry(preset: PeriodPreset) -> &'static (PeriodPreset, &'static str, &'static str) {
    PERIOD_PRESETS
        .iter()
        .find(|entry| entry.0 == preset)
        .expect("registered period preset")
}

impl Render for DashboardPeriodFilter {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let summary = self.summary();
        let row = a.control_height(None);
        let trigger = Button::new("input")
            .ghost()
            .with_size(Size::Size(row))
            .flex_1()
            .min_w_0()
            .accessibility_label(format!("{summary}, {}", self.label))
            .aria_expanded(self.open)
            .track_focus(&self.trigger)
            .child(
                div()
                    .w_full()
                    .min_w_0()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap(a.small_gap())
                    .child(a.text(a.field_role()).truncate().child(summary))
                    .child(
                        Icon::new(gpui_kit::assets::IconName::Calendar)
                            .with_size(a.text_size(a.field_role()))
                            .flex_shrink_0(),
                    ),
            )
            .on_click(cx.listener(|v, _, window, cx| {
                v.trigger.focus(window, cx);
                if v.open {
                    v.open = false;
                    cx.notify();
                    return;
                }
                v.more_open = false;
                v.draft = v.calendar_range().unwrap_or_default();
                v.open_times(window, cx);
                v.open = true;
                cx.notify();
            }));
        let clear = self.selected.map(|_| {
            a.button("clean", "×", ButtonStyle::Segment { selected: false }, None)
                .accessibility_label(format!("Clear {}", self.label))
                .on_click(cx.listener(|v, _, window, cx| {
                    v.trigger.focus(window, cx);
                    v.commit(None, window, cx);
                }))
        });
        let anchor = div()
            .id(self.id.clone())
            .test_support()
            .flex()
            .min_w_0()
            .items_center()
            .rounded(a.radius())
            .border_1()
            .border_color(a.workspace_colors().edge.gpui())
            .bg(a.palette().canvas.gpui())
            .child(trigger)
            .children(clear)
            .on_key_down(
                cx.listener(|v, event: &gpui_kit::KeyDownEvent, window, cx| {
                    if event.keystroke.key == "delete"
                        && v.selected.is_some()
                        && v.trigger.is_focused(window)
                    {
                        v.commit(None, window, cx);
                        cx.stop_propagation();
                    }
                }),
            );
        // The calendar starts a new control region, just like a web portal.
        let calendar = a.form_controls();
        let a = &calendar;
        let mut options = CalendarOptions::default();
        options.first_weekday = jiff::civil::Weekday::Monday;
        options.initial_month = match self.selected {
            Some(DashboardPeriod::Custom { start, .. }) => Some(start),
            _ => self.reference,
        };
        let owner = cx.weak_entity();
        let spacing = a.spatial();
        let gap = spacing.gap_md();
        let month_width = (spacing.control_height_md() + gap) * 7.;
        let frame = (spacing.gap_md() + a.small_gap()) * 2. + gpui_kit::px(2.);
        let available = window.viewport_size().width - spacing.layout_gap_sm() * 2.;
        let pair_width = month_width * 2. + gap;
        let two_months = available >= pair_width + frame;
        let sidebar_width = spacing.control_height_md() * 6.;
        let calendar_width = if two_months { pair_width } else { month_width };
        let sidebar_fits = available >= calendar_width + gap + sidebar_width + frame;
        let extras_beside = self.more_open && sidebar_fits;
        let beside = self.shortcuts_beside
            && !self.more_open
            && two_months
            && !self.options.is_empty()
            && sidebar_fits;
        let panel_width = calendar_width
            + frame
            + if beside || extras_beside {
                sidebar_width + gap
            } else {
                gpui_kit::px(0.)
            };
        let grid = RangeCalendar::new(a, (self.id.clone(), "calendar"), "Choose dates")
            .options(options)
            .in_period_picker(two_months)
            .value(self.draft)
            .on_change(move |range, window, cx| {
                let _ = owner.update(cx, |v, cx| v.choose(*range, window, cx));
            });
        let shortcuts = div()
            .id("shortcuts")
            .test_support()
            .flex()
            .flex_col()
            .gap(a.small_gap())
            .border_color(a.palette().border.gpui())
            .when(beside, |el| el.border_l_1().pl(spacing.inset_md()))
            .when(!beside, |el| el.border_t_1().pt(a.small_gap()));
        let caption = div()
            .id((ElementId::from("Last"), "label"))
            .test_support()
            .h(a.spatial().control_height_md())
            .flex()
            .items_center()
            .font_family(a.sans_family())
            .type_role(a, TextRole::Caption)
            .text_color(a.palette().muted.gpui())
            .child("Last");
        let pending = self.draft.start.filter(|_| self.draft.end.is_none());
        let mut row = div()
            .id(if pending.is_some() {
                "finish-range"
            } else {
                "Last"
            })
            .test_support()
            .role(gpui_kit::Role::Group)
            .aria_label(if pending.is_some() {
                "Complete selection"
            } else {
                "Last"
            })
            .flex()
            .items_center()
            .flex_wrap()
            .gap(a.small_gap())
            .children(
                (pending.is_none()
                    && self
                        .options
                        .iter()
                        .any(|(preset, _)| preset.quick_label().is_some()))
                .then_some(caption),
            );
        let mut more = Vec::new();
        for (preset, label) in &self.options {
            let value = Some(DashboardPeriod::Preset(*preset));
            if let Some(code) = preset.quick_label() {
                if pending.is_some() {
                    continue;
                }
                row = row.child(
                    Tooltip::new(a, preset_entry(*preset).1, code, label.clone())
                        .pressed(self.selected == value)
                        .on_click(cx.listener(move |v, _, window, cx| v.commit(value, window, cx))),
                );
            } else {
                let selected = self.selected == value;
                more.push(
                    Button::new(preset_entry(*preset).1)
                        .ghost()
                        .with_size(Size::Size(spacing.control_height_md()))
                        .h(spacing.control_height_md())
                        .w_full()
                        .px(a.control_inset())
                        .rounded(a.radius())
                        .toggled(selected)
                        .when(selected, |button| button.bg(a.palette().selected.gpui()))
                        .accessibility_label(label.clone())
                        .child(
                            a.text(TextRole::Body)
                                .w_full()
                                .truncate()
                                .child(label.clone()),
                        )
                        .on_click(cx.listener(move |v, _, window, cx| v.commit(value, window, cx))),
                );
            }
        }
        if let Some(day) = pending {
            row = row
                .child(
                    Tooltip::new(a, "only-day", "Only this day", format!("Select {day}")).on_click(
                        cx.listener(move |v, _, w, cx| {
                            v.choose(DateRange::between(day, day), w, cx)
                        }),
                    ),
                )
                .when_some(
                    day.checked_sub(Span::new().days(day.weekday().to_monday_zero_offset()))
                        .ok()
                        .and_then(|start| {
                            start
                                .checked_add(Span::new().days(6))
                                .ok()
                                .map(|end| DateRange::between(start, end))
                        }),
                    |group, week| {
                        group.child(
                            Tooltip::new(
                                a,
                                "whole-week",
                                "Whole week",
                                "Select Monday through Sunday",
                            )
                            .on_click(cx.listener(move |v, _, w, cx| v.choose(week, w, cx))),
                        )
                    },
                );
        }
        let extras = if more.is_empty() {
            None
        } else {
            let icon = if self.more_open {
                gpui_kit::assets::IconName::Minus
            } else {
                gpui_kit::assets::IconName::Plus
            };
            row = row.child(
                Button::new("more-periods")
                    .ghost()
                    .with_size(Size::Size(spacing.control_height_md()))
                    .w(spacing.control_height_md())
                    .aria_expanded(self.more_open)
                    .accessibility_label("More periods")
                    .tooltip(if self.more_open {
                        "Hide more periods"
                    } else {
                        "More periods"
                    })
                    .icon(Icon::new(icon))
                    .on_click(cx.listener(|v, _, _, cx| {
                        v.more_open = !v.more_open;
                        cx.notify();
                    })),
            );
            self.more_open.then(|| {
                div()
                    .id("extra-periods")
                    .test_support()
                    .role(gpui_kit::Role::Group)
                    .aria_label("More periods")
                    .flex()
                    .flex_col()
                    .gap(a.small_gap())
                    .border_color(a.palette().border.gpui())
                    .when(extras_beside, |el| {
                        el.w(sidebar_width)
                            .flex_shrink_0()
                            .border_l_1()
                            .pl(spacing.inset_md())
                    })
                    .when(!extras_beside, |el| {
                        el.w_full().border_t_1().pt(spacing.inset_md())
                    })
                    .child(a.text(TextRole::Heading).child("More periods"))
                    .children(more)
            })
        };
        let shortcuts = shortcuts.child(row);
        let picker = div()
            .flex()
            .items_start()
            .gap(gap)
            .when(!beside, |el| el.flex_col())
            .child(
                div()
                    .min_w_0()
                    .when(beside, |el| el.flex_1())
                    .when(!beside, |el| el.w_full())
                    .child(grid),
            )
            .children((!self.options.is_empty() || pending.is_some()).then(|| {
                div()
                    .when(beside, |el| el.w(sidebar_width).flex_shrink_0())
                    .when(!beside, |el| el.w_full())
                    .child(shortcuts)
            }));
        let mut clock_modes = self.minute_precision.then(|| {
            let mut group = ControlGroup::new(a, "clock-format", "Clock format");
            for (cycle, label) in [(HourCycle::H12, "12h"), (HourCycle::H23, "24h")] {
                let selected = self.hour_cycle == cycle;
                group = group.child(
                    a.button(label, label, ButtonStyle::Segment { selected }, None)
                        .toggled(selected)
                        .accessibility_label(format!("{label} clock"))
                        .on_click(
                            cx.listener(move |v, _, window, cx| v.change_cycle(cycle, window, cx)),
                        ),
                );
            }
            group
        });
        let content = div()
            .flex()
            .flex_col()
            .gap(a.spatial().gap_md())
            .children(self.time_error.as_ref().map(|msg| {
                a.text(TextRole::Caption)
                    .id("time-error")
                    .test_support()
                    .role(gpui_kit::Role::Status)
                    .text_color(a.palette().danger.gpui())
                    .child(msg.clone())
            }))
            .child(picker);
        let owner = cx.weak_entity();
        let heading = {
            let text = match (self.draft.start, self.draft.end) {
                (Some(start), Some(end)) => format!("{start} → {end}"),
                (Some(start), None) => format!("{start} → …"),
                _ => "Choose dates".to_string(),
            };
            let header = div()
                .id((self.id.clone(), "bounds"))
                .test_support()
                .role(if self.minute_precision {
                    gpui_kit::Role::Group
                } else {
                    gpui_kit::Role::Status
                })
                .aria_label(text)
                .flex()
                .items_center()
                .gap(gap)
                .pb(spacing.inset_md())
                .border_b_1()
                .border_color(a.palette().border.gpui());
            let stacked = self.minute_precision && !two_months;
            header
                .when(stacked, |row| row.flex_col().items_start())
                .children(
                    [
                        ("From", self.draft.start, "Start time"),
                        ("To", self.draft.end, "End time"),
                    ]
                    .into_iter()
                    .enumerate()
                    .map(|(index, (label, date, time_label))| {
                        let date = a
                            .text(TextRole::Heading)
                            .id((self.id.clone(), label))
                            .test_support()
                            .child(date.map_or_else(
                                || {
                                    if label == "To" && pending.is_some() {
                                        "Choose end date"
                                    } else {
                                        "—"
                                    }
                                    .to_string()
                                },
                                |date| date.strftime("%d %b %Y").to_string(),
                            ));
                        let pair = div()
                            .flex()
                            .items_center()
                            .gap(spacing.inset_md())
                            .child(date)
                            .children(self.time_inputs.as_ref().map(|editors| {
                                div()
                                    .id(time_label)
                                    .test_support()
                                    .role(gpui_kit::Role::Group)
                                    .aria_label(time_label)
                                    .flex_shrink_0()
                                    .child(
                                        TimeField::new(&editors[index].0)
                                            .with_size(Size::Size(spacing.control_height_md()))
                                            .h(spacing.control_height_md())
                                            .type_role(a, TextRole::Caption)
                                            .rounded(a.radius())
                                            .invalid(self.time_error.is_some()),
                                    )
                            }));
                        let caption = a
                            .text(TextRole::Caption)
                            .text_color(a.palette().muted.gpui())
                            .child(label);
                        let clock = if index == 1 { clock_modes.take() } else { None };
                        div()
                            .flex()
                            .flex_col()
                            .when(!stacked, |group| group.flex_1())
                            .child(
                                div()
                                    .flex()
                                    .items_center()
                                    .justify_between()
                                    .child(caption)
                                    .children(clock),
                            )
                            .child(pair)
                    }),
                )
        };
        let popup = Popover::new(
            a,
            (self.id.clone(), "popup"),
            self.label.clone(),
            "Choose dates",
        )
        .anchored_to(anchor, panel_width)
        .open(self.open)
        .content(move |_, _, _| {
            div()
                .flex()
                .when(!extras_beside, |el| el.flex_col())
                .gap(gap)
                .child(
                    div()
                        .min_w_0()
                        .flex()
                        .flex_col()
                        .gap(gap)
                        .when(extras_beside, |el| el.flex_1())
                        .when(!extras_beside, |el| el.w_full())
                        .child(heading)
                        .child(content),
                )
                .children(extras)
        })
        .on_open_change(move |open, _, cx| {
            let _ = owner.update(cx, |v, cx| {
                v.open = *open;
                cx.notify();
            });
        });
        Field::new(a, self.id.clone(), self.label.clone()).control(self.trigger.clone(), popup)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde::Deserialize;
    #[derive(Deserialize)]
    struct Case {
        period: serde_json::Value,
        now: String,
        zone: String,
        from: String,
        to: String,
    }
    #[test]
    fn matches_web_period_contract() {
        let cases: Vec<Case> = serde_json::from_str(include_str!(
            "../../examples/fixtures/dashboard-periods.json"
        ))
        .unwrap();
        for c in cases {
            let period = match c.period.as_str() {
                Some(key) => DashboardPeriod::Preset(
                    PERIOD_PRESETS
                        .iter()
                        .find(|(_, id, _)| *id == key)
                        .unwrap()
                        .0,
                ),
                None if c.period.get("startTime").is_some() => DashboardPeriod::Minutes {
                    start: format!(
                        "{}T{}",
                        c.period["start"].as_str().unwrap(),
                        c.period["startTime"].as_str().unwrap()
                    )
                    .parse()
                    .unwrap(),
                    end: format!(
                        "{}T{}",
                        c.period["end"].as_str().unwrap(),
                        c.period["endTime"].as_str().unwrap()
                    )
                    .parse()
                    .unwrap(),
                },
                None => DashboardPeriod::Custom {
                    start: c.period["start"].as_str().unwrap().parse().unwrap(),
                    end: c.period["end"].as_str().unwrap().parse().unwrap(),
                },
            };
            assert_eq!(
                period.resolve(c.now.parse().unwrap(), &c.zone).unwrap(),
                (c.from.parse().unwrap(), c.to.parse().unwrap()),
                "{period:?} in {}",
                c.zone
            );
        }
    }
}
