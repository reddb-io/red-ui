use super::roving::RovingFocus;
use crate::{Appearance, IconName, TextRole, TypeRole as _};
use gpui_kit::{
    App, AppContext as _, ElementId, Entity, FontWeight, InteractiveElement as _,
    IntoElement, KeyDownEvent, ParentElement as _, RenderOnce, Role, SharedString,
    StatefulInteractiveElement as _, Styled, TestSupportExt as _, Window,
    base::{
        Button, CalendarState as KitState, Date as KitDate, LayoutDirection, LogicalStyledExt as _,
    },
    div,
    prelude::FluentBuilder as _,
    px,
};
use jiff::Span;
use std::rc::Rc;

pub use jiff::civil::{Date, Weekday};

const EN_MONTHS: [&str; 12] = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const PT_MONTHS: [&str; 12] = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
];

type Change<T> = Rc<dyn Fn(T, &mut Window, &mut App)>;

/// A range may have a start and no end while the user is choosing dates.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub struct DateRange {
    pub start: Option<Date>,
    pub end: Option<Date>,
}

impl DateRange {
    /// Creates a complete range, ordering the two dates.
    pub fn between(first: Date, last: Date) -> Self {
        Self {
            start: Some(first.min(last)),
            end: Some(first.max(last)),
        }
    }

    fn from_kit(value: KitDate) -> Self {
        Self {
            start: value.start(),
            end: value.end(),
        }
    }

    fn into_kit(self) -> KitDate {
        match (self.start, self.end) {
            (Some(start), Some(end)) => KitDate::Range(Some(start.min(end)), Some(start.max(end))),
            (start, end) => KitDate::Range(start.or(end), None),
        }
    }
}

/// Labels for a Gregorian calendar. Weekday strings are ordered Sunday to Saturday.
#[derive(Clone, Copy)]
pub struct CalendarLabels {
    pub weekdays: [&'static str; 7],
    pub previous_month: &'static str,
    pub next_month: &'static str,
    pub month_label: fn(Date) -> SharedString,
    pub day_label: fn(Date) -> SharedString,
}

impl Default for CalendarLabels {
    fn default() -> Self {
        Self {
            weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
            previous_month: "Previous month",
            next_month: "Next month",
            month_label: |date| {
                format!("{} {}", EN_MONTHS[date.month() as usize - 1], date.year()).into()
            },
            day_label: |date| {
                format!(
                    "{} {}, {}",
                    EN_MONTHS[date.month() as usize - 1],
                    date.day(),
                    date.year()
                )
                .into()
            },
        }
    }
}

impl CalendarLabels {
    /// Portuguese labels for month navigation, weekdays and accessible dates.
    pub fn portuguese() -> Self {
        Self {
            weekdays: ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"],
            previous_month: "Mês anterior",
            next_month: "Próximo mês",
            month_label: |date| {
                format!(
                    "{} de {}",
                    PT_MONTHS[date.month() as usize - 1],
                    date.year()
                )
                .into()
            },
            day_label: |date| {
                format!(
                    "{} de {} de {}",
                    date.day(),
                    PT_MONTHS[date.month() as usize - 1],
                    date.year()
                )
                .into()
            },
        }
    }
}

/// Locale, availability and initial view shared by the three date controls.
#[derive(Clone)]
pub struct CalendarOptions {
    pub labels: CalendarLabels,
    pub first_weekday: Weekday,
    pub initial_month: Option<Date>,
    pub min: Option<Date>,
    pub max: Option<Date>,
    pub disabled: bool,
    disabled_date: Option<Rc<dyn Fn(Date) -> bool>>,
}

impl Default for CalendarOptions {
    fn default() -> Self {
        Self {
            labels: CalendarLabels::default(),
            first_weekday: Weekday::Sunday,
            initial_month: None,
            min: None,
            max: None,
            disabled: false,
            disabled_date: None,
        }
    }
}

impl CalendarOptions {
    /// Excludes matching dates from selection and keyboard focus.
    pub fn disable_dates(mut self, disable: impl Fn(Date) -> bool + 'static) -> Self {
        self.disabled_date = Some(Rc::new(disable));
        self
    }

    fn allows(&self, date: Date) -> bool {
        !self.disabled
            && self.min.is_none_or(|min| date >= min)
            && self.max.is_none_or(|max| date <= max)
            && !self
                .disabled_date
                .as_ref()
                .is_some_and(|disabled| disabled(date))
    }

    fn admits_month(&self, month: Date) -> bool {
        !self.disabled
            && self.min.is_none_or(|min| month.last_of_month() >= min)
            && self.max.is_none_or(|max| month <= max)
            && !matches!((self.min, self.max), (Some(min), Some(max)) if min > max)
    }

    fn clamp(&self, date: Date) -> Date {
        date.max(self.min.unwrap_or(Date::MIN))
            .min(self.max.unwrap_or(Date::MAX))
    }
}

/// RedDB's calendar for choosing one civil date.
#[derive(IntoElement)]
pub struct Calendar {
    grid: CalendarGrid,
}

impl Calendar {
    /// Creates a calendar with local selection and the supplied accessible name.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            grid: CalendarGrid::new(appearance, id.into(), label.into(), KitDate::Single(None)),
        }
    }

    /// Supplies the controlled value. Pass `None` to keep the selection empty.
    pub fn value(mut self, value: Option<Date>) -> Self {
        self.grid.controlled = Some(KitDate::Single(value));
        self
    }

    /// Sets locale and disabled dates, and optionally the initial visible month.
    pub fn options(mut self, options: CalendarOptions) -> Self {
        self.grid.options = options;
        self
    }

    /// Reports date activation. Activating an already selected day clears it.
    pub fn on_change(
        mut self,
        change: impl Fn(&Option<Date>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.grid.on_change = Some(Rc::new(move |value, window, cx| {
            change(&value.start(), window, cx)
        }));
        self
    }

    pub(super) fn in_picker(mut self) -> Self {
        self.grid.frame = false;
        self.grid.prevent_deselect = true;
        self
    }
}

impl RenderOnce for Calendar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        self.grid.render(window, cx)
    }
}

/// RedDB's calendar for choosing the two bounds of an inclusive range.
#[derive(IntoElement)]
pub struct RangeCalendar {
    grid: CalendarGrid,
}

impl RangeCalendar {
    /// Creates a range calendar with local selection and the supplied accessible name.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            grid: CalendarGrid::new(
                appearance,
                id.into(),
                label.into(),
                KitDate::Range(None, None),
            ),
        }
    }

    /// Lets the seven columns divide the available width of the host panel.
    pub(crate) fn in_period_picker(mut self, two_months: bool) -> Self {
        self.grid.frame = false;
        self.grid.two_months = two_months;
        self.grid.full_width = true;
        self
    }

    /// Supplies a controlled range, including an incomplete selection.
    pub fn value(mut self, value: DateRange) -> Self {
        self.grid.controlled = Some(value.into_kit());
        self
    }

    /// Sets locale and disabled dates, and optionally the initial visible month.
    pub fn options(mut self, options: CalendarOptions) -> Self {
        self.grid.options = options;
        self
    }

    /// Reports the first bound and the completed range as the user chooses dates.
    pub fn on_change(
        mut self,
        change: impl Fn(&DateRange, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.grid.on_change = Some(Rc::new(move |value, window, cx| {
            change(&DateRange::from_kit(value), window, cx)
        }));
        self
    }
}

impl RenderOnce for RangeCalendar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        self.grid.render(window, cx)
    }
}

struct CalendarGrid {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    options: CalendarOptions,
    initial: KitDate,
    controlled: Option<KitDate>,
    on_change: Option<Change<KitDate>>,
    frame: bool,
    full_width: bool,
    two_months: bool,
    prevent_deselect: bool,
}

struct CalendarMemory {
    calendar: Entity<KitState>,
    cursor: Option<Date>,
    preview: Option<Date>,
    focus: RovingFocus<Date>,
}

impl CalendarGrid {
    fn new(appearance: &Appearance, id: ElementId, label: SharedString, initial: KitDate) -> Self {
        Self {
            appearance: appearance.clone(),
            id,
            label,
            initial,
            options: CalendarOptions::default(),
            controlled: None,
            on_change: None,
            frame: true,
            full_width: false,
            two_months: false,
            prevent_deselect: false,
        }
    }

    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let options = self.options.clone();
        let initial = self.controlled.unwrap_or(self.initial);
        let memory = window.use_keyed_state((self.id.clone(), "dates"), cx, |window, cx| {
            let calendar = cx.new(|cx| {
                let mut calendar = KitState::new(window, cx);
                calendar.apply_date(initial);
                let month = initial
                    .start()
                    .or(options.initial_month)
                    .unwrap_or_else(|| calendar.today());
                go_to(&mut calendar, options.clamp(month));
                calendar
            });
            CalendarMemory {
                calendar,
                cursor: None,
                preview: None,
                focus: RovingFocus::default(),
            }
        });
        let calendar = memory.read(cx).calendar.clone();
        if let Some(value) = self.controlled
            && calendar.read(cx).date() != value
        {
            calendar.update(cx, |calendar, _| {
                let month = displayed_month(calendar);
                calendar.apply_date(value);
                // Updating the value should not reset an explicitly browsed month.
                go_to(calendar, month);
            });
        }

        let model = calendar.read(cx);
        let month = displayed_month(model);
        let today = model.today();
        let value = model.date();
        let pending = matches!(value, KitDate::Range(Some(_), None));
        let candidate = memory.read(cx).preview.filter(|_| pending);
        let preview = value
            .start()
            .zip(candidate)
            .map(|(first, last)| DateRange::between(first, last).into_kit());
        let second = month
            .checked_add(Span::new().months(1))
            .ok()
            .filter(|date| self.two_months && options.admits_month(*date));
        let pages: Vec<_> = std::iter::once(month)
            .chain(second)
            .map(|month| {
                let start = i64::from(month.weekday().since(options.first_weekday));
                let days: Vec<_> = (0..42)
                    .map(|day| month.checked_add(Span::new().days(day - start)).ok())
                    .collect();
                (month, days)
            })
            .collect();
        let enabled = pages
            .iter()
            .flat_map(|(month, days)| {
                days.iter()
                    .flatten()
                    .copied()
                    .filter(|date| date.month() == month.month() && options.allows(*date))
            })
            .collect::<Vec<_>>();
        let preferred = memory
            .read(cx)
            .cursor
            .filter(|date| enabled.contains(date))
            .or_else(|| value.start().filter(|date| enabled.contains(date)))
            .or_else(|| enabled.contains(&today).then_some(today));
        let focus = memory.read(cx).focus.prepare(enabled, preferred, cx);

        let appearance = &self.appearance;
        let side = appearance.spatial().control_height_md();
        let inset = appearance.spatial().inset_md();
        let palette = appearance.palette();
        let previous = month
            .checked_add(Span::new().months(-1))
            .ok()
            .filter(|date| options.admits_month(*date));
        let next = month
            .checked_add(Span::new().months(1))
            .ok()
            .filter(|date| options.admits_month(*date));
        let rtl = LayoutDirection::global(cx).is_rtl();
        // Keep the browsing height stable while giving the space to actual dates.
        let week_count = if self.frame {
            6
        } else {
            pages
                .iter()
                .filter_map(|(month, days)| {
                    days.iter()
                        .rposition(|date| date.is_some_and(|date| date.month() == month.month()))
                        .map(|last| last / 7 + 1)
                })
                .max()
                .unwrap_or(6)
        };
        let week_height = side * 6. / week_count as f32;
        let month_views = pages
            .iter()
            .enumerate()
            .map(|(index, (month, days))| {
                let role_label = (options.labels.month_label)(*month);
                let header = div()
                    .flex_row_dir(cx)
                    .items_center()
                    .justify_between()
                    .gap(appearance.spatial().gap_md())
                    .child(if index == 0 {
                        self.navigation(
                            "previous",
                            options.labels.previous_month,
                            previous,
                            !rtl,
                            &memory,
                        )
                        .into_any_element()
                    } else {
                        div().size(side).into_any_element()
                    })
                    .child(
                        div()
                            .id((
                                self.id.clone(),
                                if index == 0 { "month" } else { "next-month" },
                            ))
                            .test_support()
                            .role(Role::Status)
                            .aria_label(role_label.clone())
                            .type_role(appearance, appearance.label_role())
                            .child(role_label.clone()),
                    )
                    .child(if index + 1 == pages.len() {
                        self.navigation("next", options.labels.next_month, next, rtl, &memory)
                            .into_any_element()
                    } else {
                        div().size(side).into_any_element()
                    });
                let headings = div()
                    .id("weekdays")
                    .role(Role::Row)
                    .flex_row_dir(cx)
                    .children((0..7).map(|index| {
                        let index =
                            (options.first_weekday.to_sunday_zero_offset() as usize + index) % 7;
                        appearance
                            .text(TextRole::Caption)
                            .id(index)
                            .role(Role::ColumnHeader)
                            .min_w_0()
                            .flex_1()
                            .h(side)
                            .flex()
                            .items_center()
                            .justify_center()
                            .text_color(palette.muted.gpui())
                            .child(options.labels.weekdays[index])
                    }));
                let weeks: Vec<_> = days
                    .chunks(7)
                    .take(week_count)
                    .enumerate()
                    .map(|(row, week)| {
                        let row_start = (week_height * row as f32).round();
                        let row_end = (week_height * (row + 1) as f32).round();
                        let row_height = row_end - row_start;
                        div()
                            .id(("week", row))
                            .role(Role::Row)
                            .flex_row_dir(cx)
                            .children(week.iter().enumerate().map(|(column, date)| {
                                let cell = div()
                                    .id(column)
                                    .role(Role::GridCell)
                                    .flex()
                                    .flex_1()
                                    .min_w_0()
                                    .h(row_height);
                                let Some(date) = *date else {
                                    return cell.into_any_element();
                                };
                                let outside = date.month() != month.month();
                                if outside && !self.frame {
                                    return cell.into_any_element();
                                }
                                let disabled = outside || !options.allows(date);
                                let selected = value.is_active(&date);
                                let in_range = value.is_in_range(&date);
                                let ink = if selected {
                                    palette.on_primary.gpui()
                                } else if disabled {
                                    palette.muted.gpui()
                                } else {
                                    palette.ink.gpui()
                                };
                                let focus_color = appearance.workspace_colors().focus.gpui();
                                let button = Button::new((self.id.clone(), date.to_string()))
                                    .accessibility_label((options.labels.day_label)(date))
                                    .aria_selected(selected || in_range)
                                    .disabled(disabled)
                                    .when_some(focus.target(date), |button, (handle, stop)| {
                                        button.track_focus(handle).tab_stop(stop)
                                    })
                                    .when(!disabled, |button| {
                                        let memory = memory.clone();
                                        let change = self.on_change.clone();
                                        button
                                            .cursor_pointer()
                                            .when(!selected, |button| {
                                                button.hover(|style| style.bg(palette.hover.gpui()))
                                            })
                                            .focus_visible(move |style| super::motion::focus_ring(style, focus_color))
                                            .on_click({
                                                let prevent_deselect = self.prevent_deselect;
                                                move |_, window, cx| {
                                                    activate(
                                                        &memory,
                                                        date,
                                                        prevent_deselect,
                                                        &change,
                                                        window,
                                                        cx,
                                                    )
                                                }
                                            })
                                    })
                                    .relative()
                                    .flex_1()
                                    .min_w_0()
                                    .h(row_height)
                                    .rounded(appearance.radius())
                                    .text_color(ink)
                                    .when(in_range && !selected, |button| {
                                        button
                                            .bg(if self.frame {
                                                palette.selected.gpui()
                                            } else {
                                                palette.primary.gpui().opacity(0.25)
                                            })
                                            .rounded(px(0.))
                                    })
                                    .when(
                                        in_range
                                            && value.start() == Some(date)
                                            && value.end() != Some(date),
                                        |button| button.rounded_e(px(0.), cx),
                                    )
                                    .when(
                                        in_range
                                            && value.end() == Some(date)
                                            && value.start() != Some(date),
                                        |button| button.rounded_s(px(0.), cx),
                                    )
                                    .when(
                                        !selected
                                            && preview
                                                .is_some_and(|range| range.is_in_range(&date)),
                                        |button| {
                                            button
                                                .bg(if self.frame {
                                                    palette.hover.gpui()
                                                } else {
                                                    palette.primary.gpui().opacity(0.14)
                                                })
                                                .rounded(px(0.))
                                        },
                                    )
                                    .when(!selected && candidate == Some(date), |button| {
                                        button
                                            .border_1()
                                            .border_color(appearance.workspace_colors().edge.gpui())
                                            .rounded(appearance.radius())
                                    })
                                    .when(selected, |button| {
                                        button.bg(palette.primary.gpui()).font_weight(
                                            if matches!(value, KitDate::Range(..)) {
                                                FontWeight::BOLD
                                            } else {
                                                FontWeight::MEDIUM
                                            },
                                        )
                                    })
                                    .when(outside, |button| button.opacity(0.5))
                                    .child(date.day().to_string())
                                    .when(today == date, |button| {
                                        let dot = appearance.spatial().gap_md() / 2.;
                                        button.child(
                                            div()
                                                .absolute()
                                                .bottom(dot)
                                                .left(gpui_kit::relative(0.5))
                                                .ml(-dot / 2.)
                                                .size(dot)
                                                .rounded_full()
                                                .bg(ink),
                                        )
                                    });
                                cell.when(pending && !disabled, |cell| {
                                    let memory = memory.clone();
                                    cell.on_hover(move |over, _, cx| {
                                        let current = memory.read(cx).preview;
                                        if (*over && current != Some(date))
                                            || (!over && current == Some(date))
                                        {
                                            memory.update(cx, |memory, cx| {
                                                memory.preview = over.then_some(date);
                                                cx.notify();
                                            });
                                        }
                                    })
                                })
                                .aria_selected(selected || in_range)
                                .child(button)
                                .into_any_element()
                            }))
                    })
                    .collect();
                let grid_id = ElementId::from((
                    self.id.clone(),
                    if index == 0 { "grid" } else { "next-grid" },
                ));
                div()
                    .flex()
                    .flex_col()
                    .min_w_0()
                    .flex_1()
                    .gap(appearance.spatial().gap_md())
                    .child(header)
                    .child(
                        div()
                            .id(grid_id)
                            .test_support()
                            .role(Role::Grid)
                            .aria_label(format!("{}, {}", self.label, role_label))
                            .flex()
                            .flex_col()
                            .child(headings)
                            .children(weeks),
                    )
            })
            .collect::<Vec<_>>();
        div()
            .id(self.id)
            .test_support()
            .flex_row_dir(cx)
            .w(side * 7. + if self.frame { inset * 2. } else { px(0.) })
            .when(self.full_width, |root| root.w_full())
            .max_w_full()
            .gap(if self.frame {
                appearance.spatial().layout_gap_md()
            } else {
                appearance.spatial().gap_md()
            })
            .font_family(appearance.sans_family())
            .type_role(appearance, appearance.label_role())
            .font_weight(FontWeight::NORMAL)
            .text_color(palette.ink.gpui())
            .when(self.frame, |root| {
                root.p(inset)
                    .rounded(appearance.panel_radius())
                    .border_1()
                    .border_color(palette.border.gpui())
                    .bg(palette.canvas.gpui())
            })
            .children(month_views)
            .on_key_down(move |event, window, cx| {
                let Some(from) = focus.focused_id(window) else {
                    return;
                };
                let Some(to) = key_target(from, event, &options, rtl) else {
                    return;
                };
                let keep_month = second == Some(to.first_of_month());
                move_cursor(&memory, to, Some(window), keep_month, cx);
                cx.stop_propagation();
            })
    }

    fn navigation(
        &self,
        id: &str,
        label: &str,
        month: Option<Date>,
        left: bool,
        memory: &Entity<CalendarMemory>,
    ) -> Button {
        let appearance = &self.appearance;
        let focus = appearance.workspace_colors().focus.gpui();
        let hover = appearance.palette().hover.gpui();
        let glyph = px(appearance
            .system
            .tokens
            .choice_spacing(appearance.density())
            .glyph);
        let icon = if left {
            IconName::ChevronLeft
        } else {
            IconName::ChevronRight
        };
        Button::new((self.id.clone(), id))
            .accessibility_label(label.to_owned())
            .disabled(month.is_none())
            .size(appearance.spatial().control_height_md())
            .rounded(appearance.radius())
            .bg(if self.frame {
                appearance.palette().canvas.gpui()
            } else {
                appearance.palette().sunken.gpui()
            })
            .text_color(appearance.palette().ink.gpui())
            .when(month.is_none(), |button| button.opacity(0.5))
            .when_some(month, |button, month| {
                let memory = memory.clone();
                button
                    .cursor_pointer()
                    .hover(move |style| style.bg(hover))
                    .focus_visible(move |style| super::motion::focus_ring(style, focus))
                    .on_click(move |_, _, cx| move_cursor(&memory, month, None, false, cx))
            })
            .child(icon.render(glyph))
    }
}

fn displayed_month(state: &KitState) -> Date {
    jiff::civil::date(state.current_year() as i16, state.current_month() as i8, 1)
}

fn go_to(state: &mut KitState, date: Date) {
    state.select_year(date.year().into());
    state.select_month(date.month() as u8);
}

fn move_cursor(
    memory: &Entity<CalendarMemory>,
    date: Date,
    focus_window: Option<&mut Window>,
    keep_month: bool,
    cx: &mut App,
) {
    memory.update(cx, |memory, cx| {
        memory.cursor = Some(date);
        memory.preview = focus_window.as_ref().map(|_| date);
        if let Some(window) = focus_window {
            memory.focus.ensure_target(date, cx).focus(window, cx);
        }
        if !keep_month {
            memory.calendar.update(cx, |state, _| go_to(state, date));
        }
        cx.notify();
    });
}

fn activate(
    memory: &Entity<CalendarMemory>,
    date: Date,
    prevent_deselect: bool,
    change: &Option<Change<KitDate>>,
    window: &mut Window,
    cx: &mut App,
) {
    let value = memory.update(cx, |memory, cx| {
        memory.cursor = Some(date);
        memory.preview = None;
        let value = memory.calendar.update(cx, |calendar, _| {
            let month = displayed_month(calendar);
            match calendar.date() {
                KitDate::Single(Some(current)) if current == date && !prevent_deselect => {
                    calendar.apply_date(KitDate::Single(None));
                }
                // The second endpoint may also be earlier than the first one.
                KitDate::Range(Some(start), None) if date < start => {
                    calendar.apply_date(KitDate::Range(Some(date), Some(start)));
                }
                _ => {
                    calendar.select_date(date);
                }
            }
            go_to(calendar, month);
            calendar.date()
        });
        cx.notify();
        value
    });
    if let Some(change) = change {
        change(value, window, cx);
    }
}

fn key_target(
    from: Date,
    event: &KeyDownEvent,
    options: &CalendarOptions,
    rtl: bool,
) -> Option<Date> {
    let modifiers = event.keystroke.modifiers;
    let key = event.keystroke.key.as_str();
    if modifiers.control
        || modifiers.alt
        || modifiers.platform
        || (modifiers.shift && !matches!(key, "pageup" | "pagedown"))
    {
        return None;
    }
    let edge = i64::from(from.weekday().since(options.first_weekday));
    let (span, direction) = match key {
        "left" => (
            Span::new().days(if rtl { 1 } else { -1 }),
            if rtl { 1 } else { -1 },
        ),
        "right" => (
            Span::new().days(if rtl { -1 } else { 1 }),
            if rtl { -1 } else { 1 },
        ),
        "up" => (Span::new().days(-7), -1),
        "down" => (Span::new().days(7), 1),
        "home" => (Span::new().days(-edge), 1),
        "end" => (Span::new().days(6 - edge), -1),
        "pageup" if modifiers.shift => (Span::new().years(-1), -1),
        "pagedown" if modifiers.shift => (Span::new().years(1), 1),
        "pageup" => (Span::new().months(-1), -1),
        "pagedown" => (Span::new().months(1), 1),
        _ => return None,
    };
    let first = from.saturating_add(Span::new().days(-edge));
    let last = first.saturating_add(Span::new().days(6));
    let mut next = options.clamp(from.saturating_add(span));
    for _ in 0..366 {
        if matches!(key, "home" | "end") && !(first..=last).contains(&next) {
            return None;
        }
        if options.allows(next) {
            return (next != from).then_some(next);
        }
        next = next.checked_add(Span::new().days(direction)).ok()?;
        if next != options.clamp(next) {
            return None;
        }
    }
    None
}
