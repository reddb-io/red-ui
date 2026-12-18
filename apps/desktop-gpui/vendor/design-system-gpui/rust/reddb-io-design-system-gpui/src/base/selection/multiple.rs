use super::*;
use crate::ButtonStyle;
use gpui::WeakEntity;
use gpui::component::combobox::{Combobox as NativeCombo, ComboboxEvent, ComboboxState};

type Native = ComboboxState<Options>;
type Provider = Rc<
    dyn Fn(SharedString, &mut Window, &mut App) -> Task<Result<Vec<SelectOption>, SharedString>>,
>;

#[derive(Clone)]
struct Remote {
    provider: Provider,
    control: WeakEntity<Native>,
    appearance: Rc<RefCell<Appearance>>,
    status: Rc<RefCell<SharedString>>,
    generation: Rc<Cell<u64>>,
}

impl Remote {
    fn options(&self, rows: Vec<SelectOption>, selected: &[(IndexPath, SelectOption)]) -> Options {
        let mut options = Options::new(rows, self.appearance.clone());
        // Keep selected labels addressable even when absent from the current result page.
        for (_, item) in selected {
            if !options.items.iter().any(|row| row.value == item.value) {
                options.items.push(item.clone());
            }
        }
        options.multiple = true;
        let source = self.clone();
        options.remote = Some(Rc::new(move |query, window, cx| {
            source.search(query, window, cx)
        }));
        options
    }

    fn search(&self, query: &str, window: &mut Window, cx: &mut App) -> Task<()> {
        let generation = self.generation.get() + 1;
        self.generation.set(generation);
        *self.status.borrow_mut() = "Searching…".into();
        let query = SharedString::from(query.to_owned());
        let request = (self.provider)(query.clone(), window, cx);
        let source = self.clone();
        let handle = window.window_handle();
        cx.spawn(async move |cx| {
            let result = request.await;
            if source.generation.get() != generation {
                return;
            }
            let _ = handle.update(cx, |_, window, cx| {
                let _ = source.control.update(cx, |state, cx| {
                    if state.query(cx).trim() != query.as_str() {
                        return;
                    }
                    let rows = match result {
                        Ok(rows) => {
                            *source.status.borrow_mut() = "No results".into();
                            rows
                        }
                        Err(message) => {
                            *source.status.borrow_mut() = message;
                            Vec::new()
                        }
                    };
                    state.set_items(source.options(rows, state.selection()), window, cx);
                    cx.notify();
                });
            });
        })
    }
}

/// Searchable multiple selection. Keep one instance for the lifetime of the field.
pub struct SearchSelect {
    native: Entity<Native>,
    appearance: Rc<RefCell<Appearance>>,
    status: Rc<RefCell<SharedString>>,
}

impl SearchSelect {
    /// Filters labels and keywords locally using the same fuzzy matching as Combobox.
    pub fn new(
        a: &Appearance,
        options: impl IntoIterator<Item = SelectOption>,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        Self::build(a, options.into_iter().collect(), None, window, cx)
    }

    /// Shows initial choices immediately. The application provides results in its preferred order
    /// and a displayable error on failure. Search results never discard selected values.
    pub fn remote(
        a: &Appearance,
        initial: Vec<SelectOption>,
        search: impl Fn(
            SharedString,
            &mut Window,
            &mut App,
        ) -> Task<Result<Vec<SelectOption>, SharedString>>
        + 'static,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        Self::build(a, initial, Some(Rc::new(search)), window, cx)
    }

    fn build(
        a: &Appearance,
        items: Vec<SelectOption>,
        provider: Option<Provider>,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        let appearance = Rc::new(RefCell::new(a.clone()));
        let status = Rc::new(RefCell::new("No results".into()));
        let native = cx.new(|cx| {
            let mut options = if let Some(provider) = provider {
                Remote {
                    provider,
                    control: cx.weak_entity(),
                    appearance: appearance.clone(),
                    status: status.clone(),
                    generation: Default::default(),
                }
                .options(items, &[])
            } else {
                Options::new(items, appearance.clone())
            };
            options.multiple = true;
            Native::new(options, vec![], window, cx)
                .multiple(true)
                .searchable(true)
        });
        Self {
            native,
            appearance,
            status,
        }
    }

    /// Returns selected stable values in selection order. An empty list means no filter.
    pub fn values(&self, cx: &App) -> Vec<SharedString> {
        self.native.read(cx).selected_values()
    }

    /// Restores enabled IDs in caller order without publishing a user change. Other IDs are
    /// ignored. Remote choices must be initially supplied, currently loaded or already selected.
    pub fn set_values(&self, values: &[SharedString], window: &mut Window, cx: &mut App) {
        let mut seen = std::collections::HashSet::new();
        let values: Vec<_> = values
            .iter()
            .filter(|value| seen.insert(*value))
            .cloned()
            .collect();
        self.native.update(cx, |state, cx| {
            state.set_selected_values(&values, window, cx)
        });
    }

    /// Reports each addition and removal immediately, including changes while the popup is open.
    pub fn on_change<T: 'static>(
        &self,
        window: &Window,
        cx: &mut Context<T>,
        mut handler: impl FnMut(&mut T, &[SharedString], &mut Window, &mut Context<T>) + 'static,
    ) -> Subscription {
        cx.subscribe_in(&self.native, window, move |view, _, event, window, cx| {
            if let ComboboxEvent::Change(values) = event {
                handler(view, values, window, cx);
            }
        })
    }

    /// Renders the labeled field with individually removable choices inside its trigger.
    pub fn in_field(
        &self,
        field: Field,
        placeholder: impl Into<SharedString>,
        window: &Window,
        cx: &App,
    ) -> AnyElement {
        *self.appearance.borrow_mut() = field.appearance.clone();
        let a = field.appearance.clone();
        let height = a.control_height(None);
        let id = field.id.clone();
        let owner = self.native.downgrade();
        let status = self.status.clone();
        let open_label = field.control_label();
        let menu_width = (a.text_size(TextRole::Body) * 30.)
            .min((window.viewport_size().width - a.spatial().gap_md() * 2.).max(px(1.)));
        let control = NativeCombo::new(&self.native)
            .placeholder(placeholder)
            .menu_width(menu_width)
            .menu_max_h(a.spatial().control_height_md() * 8.)
            .with_size(match a.density() {
                Density::Tiny => Size::Small,
                Density::Spacious => Size::Large,
                _ => Size::Medium,
            })
            .h(height)
            .px(a.inset_for(None))
            .py_0()
            .rounded(a.radius())
            .border_color(field.border_color().gpui())
            .bg(a.palette().canvas.gpui())
            .font_family(a.sans_family())
            .type_role(&a, TextRole::Body)
            .text_color(a.palette().ink.gpui())
            .empty(move |_, _| div().child(status.borrow().clone()))
            .render_trigger(move |trigger, _, _| {
                let chips = div()
                    .id("choices")
                    .test_support()
                    .flex()
                    .flex_1()
                    .min_w_0()
                    .overflow_x_scroll()
                    .items_center()
                    .gap(a.small_gap());
                let chips = if trigger.selection().is_empty() {
                    chips.children(trigger.placeholder().cloned())
                } else {
                    chips.children(trigger.selection().iter().map(|(_, item)| {
                        let owner = owner.clone();
                        let value = item.value.clone();
                        a.button(
                            value.clone(),
                            format!("{} ×", item.label),
                            ButtonStyle::Segment { selected: true },
                            None,
                        )
                        .accessibility_label(format!("Remove {}", item.label))
                        .h(height - a.small_gap())
                        .px(a.small_gap())
                        .flex_none()
                        .on_click(move |_, window, cx| {
                            cx.stop_propagation();
                            let _ = owner.update(cx, |state, cx| {
                                let mut values = state.selected_values();
                                values.retain(|v| v != &value);
                                state.set_selected_values(&values, window, cx);
                                cx.emit(ComboboxEvent::Change(state.selected_values()));
                                state.focus(window, cx);
                            });
                        })
                    }))
                };
                div()
                    .flex()
                    .w_full()
                    .min_w_0()
                    .items_center()
                    .gap(a.small_gap())
                    .child(chips)
                    .child(
                        div()
                            .id("open")
                            .test_support()
                            .role(Role::Label)
                            .aria_label(open_label.clone())
                            .flex_shrink_0()
                            .child(IconName::ChevronDown.render(a.text_size(TextRole::Caption))),
                    )
            });
        field.control(
            self.native.focus_handle(cx),
            div().id(id).h(height).test_support().child(control),
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::Scheme;
    use gpui::{HeadlessAppContext, Render, WindowOptions, open_window, test::TestWindowExt as _};
    use gpui_kit::test::TestQueryExt as _;
    use std::{sync::Arc, time::Duration};

    struct RemoteField {
        appearance: Appearance,
        select: SearchSelect,
    }

    impl Render for RemoteField {
        fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
            self.select.in_field(
                Field::new(&self.appearance, "projects", "Projects"),
                "All projects",
                window,
                cx,
            )
        }
    }

    #[test]
    fn remote_search_preserves_off_page_values_and_displays_failures() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(gpui::assets::Assets),
        );
        let (handle, view) = app.update(|cx| {
            let a = Appearance::initialize(cx, Scheme::Dark);
            open_window(
                WindowOptions {
                    show: false,
                    focus: false,
                    ..Default::default()
                },
                cx,
                |window, cx| {
                    cx.new(|cx| {
                        let select = SearchSelect::remote(
                            &a,
                            vec![SelectOption::new("alpha", "Alpha")],
                            |query, _, cx| {
                                if query == "slow" {
                                    let delay =
                                        cx.background_executor().timer(Duration::from_secs(5));
                                    return cx.background_executor().spawn(async move {
                                        delay.await;
                                        Ok(vec![SelectOption::new("late", "Old response")])
                                    });
                                }
                                Task::ready(match query.as_str() {
                                    "beta" => Ok(vec![SelectOption::new("beta", "Beta")]),
                                    "fail" => Err("Search unavailable".into()),
                                    _ => Ok(vec![SelectOption::new("alpha", "Alpha")]),
                                })
                            },
                            window,
                            cx,
                        );
                        RemoteField {
                            appearance: a,
                            select,
                        }
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            window.within("projects").click("open", cx);
            window.render_frame(cx);
            window.click("alpha", cx);
        })
        .unwrap();
        app.run_until_parked();
        for query in ["slow", "beta", "fail"] {
            app.update_window(handle, |_, window, cx| {
                let state = view.read(cx).select.native.clone();
                state.update(cx, |state, cx| state.set_query(query, window, cx));
            })
            .unwrap();
            app.advance_clock(Duration::from_secs(1));
            app.run_until_parked();
            app.update_window(handle, |_, window, cx| {
                window.render_frame(cx);
                if query == "slow" {
                    assert!(window.try_find("late").is_none());
                } else if query == "beta" {
                    window.click("beta", cx);
                } else {
                    assert_eq!(
                        view.read(cx).select.status.borrow().as_str(),
                        "Search unavailable"
                    );
                    assert!(window.try_find_by_label("Remove Alpha").is_some());
                    assert!(window.try_find_by_label("Remove Beta").is_some());
                }
            })
            .unwrap();
            app.run_until_parked();
        }
        app.advance_clock(Duration::from_secs(6));
        app.run_until_parked();
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            assert!(window.try_find("late").is_none());
            assert_eq!(
                view.read(cx).select.status.borrow().as_str(),
                "Search unavailable"
            );
            window.press("escape", cx);
            window.render_frame(cx);
            window.within("choices").click("alpha", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update(|cx| {
            assert_eq!(
                view.read(cx).select.values(cx),
                vec![SharedString::from("beta")]
            )
        });
    }
}
