use reddb_design_system_gpui::{
    TextRole,
    app::{CommandPalette, ContextMenu, OpenCommandPalette},
    base::{
        Appearance, ButtonStyle, CalendarOptions, ControlGroup, Date, DateRange, DateRangePicker,
        Density, DropdownMenu, MenuAction, Scheme,
    },
    data::{BreakdownBar, BreakdownItem, ChartSize, Histogram, KpiCard, MetricStrip, Sparkline},
    gpui::{
        App, AppContext as _, Context, FocusHandle, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, SharedString, StatefulInteractiveElement as _, Styled as _,
        Window, WindowBounds, WindowOptions, open_window, px, size,
    },
};

struct Dashboard {
    trigger: FocusHandle,
    appearance: Appearance,
    palette: bool,
    range: DateRange,
    selected: Option<SharedString>,
    runs: usize,
}

impl Dashboard {
    fn new(appearance: Appearance, window: &mut Window, cx: &mut App) -> Self {
        let trigger = cx.focus_handle();
        trigger.focus(window, cx);
        Self {
            trigger,
            appearance,
            palette: false,
            range: DateRange::default(),
            selected: None,
            runs: 0,
        }
    }
    fn actions(&self, cx: &Context<Self>) -> Vec<MenuAction> {
        let view = cx.entity().downgrade();
        let clear = cx.entity().downgrade();
        vec![
            MenuAction::new("Atualizar painel", move |_, cx| {
                let _ = view.update(cx, |v, cx| {
                    v.runs += 1;
                    cx.notify()
                });
            })
            .keywords(["recarregar", "refresh"]),
            MenuAction::new("Limpar período", move |_, cx| {
                let _ = clear.update(cx, |v, cx| {
                    v.range = DateRange::default();
                    cx.notify()
                });
            }),
            MenuAction::new("Exportar seleção", |_, _| {}).disabled(true),
        ]
    }
}

impl Render for Dashboard {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let actions = self.actions(cx);
        let view = cx.entity().downgrade();
        let palette = CommandPalette::new(
            a,
            "commands",
            "Comandos",
            actions.clone(),
            self.palette,
            move |open, _, cx| {
                let _ = view.update(cx, |v, cx| {
                    v.palette = open;
                    cx.notify()
                });
            },
        )
        .placeholder("Buscar comando…");
        let mut options = CalendarOptions::default();
        options.initial_month = Some(Date::constant(2026, 12, 1));
        options.labels = reddb_design_system_gpui::base::CalendarLabels::portuguese();
        let period = DateRangePicker::new(a, "period", "Período")
            .value(self.range)
            .placeholder("Selecionar datas")
            .options(options)
            .on_change(cx.listener(|v, range, _, cx| {
                v.range = *range;
                cx.notify()
            }));
        let controls = ControlGroup::new(a, "filters", "Controles do painel")
            .child(period)
            .child(DropdownMenu::new(a, "actions", "Ações", actions.clone()))
            .child(
                a.button("search", "Comandos", ButtonStyle::Outline, None)
                    .track_focus(&self.trigger)
                    .on_click(cx.listener(|v, _, window, cx| {
                        v.trigger.focus(window, cx);
                        v.palette = true;
                        cx.notify()
                    })),
            );
        let strip = MetricStrip::new(a, "metrics", "Indicadores")
            .child(
                KpiCard::new(a, "requests", "Volume processado", "12.345,67 MiB")
                    .action(DropdownMenu::new(
                        a,
                        "volume-actions",
                        "Ações do volume",
                        actions.clone(),
                    ))
                    .description(
                        "Dados e índices processados na última janela de coleta do inventário.",
                    )
                    .sparkline(Sparkline::new(
                        a,
                        "requests-trend",
                        "Tendência das requisições",
                        [11., 14., 13., 18., 17., 21.],
                    )),
            )
            .child(
                KpiCard::new(a, "latency", "Latência p95", "—")
                    .action(DropdownMenu::new(
                        a,
                        "latency-actions",
                        "Ações de latência",
                        actions.clone(),
                    ))
                    .description("Aguardando amostras"),
            )
            .child(KpiCard::new(
                a,
                "updates",
                "Atualizações",
                self.runs.to_string(),
            ));
        let view = cx.entity().downgrade();
        let breakdown = BreakdownBar::new(
            a,
            "disk",
            "Armazenamento por origem",
            vec![
                BreakdownItem::new("data", "Dados", 64.),
                BreakdownItem::new("index", "Índices", 28.),
                BreakdownItem::new("logs", "Logs", 8.),
            ],
        )
        .unwrap()
        .format(|v| format!("{v} GiB"))
        .selection(self.selected.clone(), move |id, _, cx| {
            let _ = view.update(cx, |v, cx| {
                v.selected = id;
                cx.notify()
            });
        });
        a.canvas()
            .id("dashboard")
            .key_context("Operations")
            .size_full()
            .overflow_y_scroll()
            .flex()
            .flex_col()
            .gap(a.spatial().layout_gap_sm())
            .p(a.spatial().layout_gap_sm())
            .on_action(cx.listener(|v, _: &OpenCommandPalette, _, cx| {
                v.palette = true;
                cx.notify()
            }))
            .child(a.text(TextRole::Heading).child("Operações"))
            .child(controls)
            .child(strip)
            .child(breakdown)
            .child(ContextMenu::new(
                "distribution-actions",
                Histogram::new(
                    a,
                    "distribution",
                    "Latência das consultas (ms)",
                    [
                        4., 8., 10., 11., 12., 13., 14., 15., 16., 18., 19., 22., 23., 25., 29.,
                        32., 38., 42.,
                    ],
                )
                .bins(8)
                .size(ChartSize::Small),
                actions,
            ))
            .child(palette)
    }
}

fn main() {
    reddb_design_system_gpui::run(Scheme::Dark, |cx, a| {
        CommandPalette::bind_shortcuts("Operations", cx);
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, size(px(840.), px(600.)), cx)),
                ..Default::default()
            },
            cx,
            |window, cx| cx.new(|cx| Dashboard::new(a.region(Some(Density::Compact)), window, cx)),
        )
        .unwrap();
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        self, ElementId, HeadlessAppContext, Role, test::TestWindowExt,
    };
    use std::sync::Arc;

    #[test]
    fn dashboard_inputs_keep_state_focus_and_layout_across_densities() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        for width in [350., 840.] {
            let (handle, view) = app.update(|cx| {
                let a = Appearance::initialize(cx, Scheme::Dark);
                CommandPalette::bind_shortcuts("Operations", cx);
                open_window(
                    WindowOptions {
                        window_bounds: Some(WindowBounds::centered(
                            None,
                            size(px(width), px(680.)),
                            cx,
                        )),
                        show: false,
                        focus: false,
                        ..Default::default()
                    },
                    cx,
                    |window, cx| cx.new(|cx| Dashboard::new(a, window, cx)),
                )
                .unwrap()
            });
            app.update_window(handle, |_, w, cx| {
                for density in Density::ALL {
                    view.update(cx, |v, cx| {
                        v.appearance = v.appearance.region(Some(density));
                        cx.notify()
                    });
                    w.render_frame(cx);
                    let first = w.find(("metric-cell", 0usize)).bounds();
                    let second = w.find(("metric-cell", 1usize)).bounds();
                    assert!(first.size.width > px(0.) && first.right() <= px(width));
                    if width > 400. {
                        assert!((first.size.width - second.size.width).abs() <= px(1.));
                        assert_eq!(first.top(), second.top());
                        assert_eq!(
                            w.find("volume-actions").bounds().bottom(),
                            w.find("latency-actions").bounds().bottom()
                        );
                        assert_eq!(
                            w.within("requests").find("kpi-value").bounds().top(),
                            w.within("latency").find("kpi-value").bounds().top()
                        );
                    } else {
                        assert!(w.find(("metric-cell", 2usize)).bounds().top() > first.top());
                    }
                    assert_eq!(w.find("filters").role(), Some(Role::Group));
                    assert_eq!(w.find("metrics").label(), Some("Indicadores"));
                }
                if width < 400. {
                    return;
                }
                let picker = ElementId::from((ElementId::from("period"), "picker"));
                let calendar = ElementId::from((ElementId::from("period"), "calendar"));
                w.click((picker.clone(), "trigger"), cx);
                w.click((calendar.clone(), "2026-12-04"), cx);
                assert!(view.read(cx).range.end.is_none());
                w.click((calendar.clone(), "2026-12-09"), cx);
                assert_eq!(
                    view.read(cx).range,
                    DateRange::between(Date::constant(2026, 12, 4), Date::constant(2026, 12, 9))
                );
                assert!(w.try_find((picker, "panel")).is_none());
                w.click(("group", 1usize), cx);
                assert_eq!(view.read(cx).selected.as_deref(), Some("index"));
                w.click(("group", 1usize), cx);
                assert!(view.read(cx).selected.is_none());
                w.click("actions", cx);
                w.press("down", cx);
                w.press("enter", cx);
                assert_eq!(view.read(cx).runs, 1);
                w.right_click("distribution", cx);
                w.press("down", cx);
                w.press("enter", cx);
                assert_eq!(view.read(cx).runs, 2);
            })
            .unwrap();
            if width < 400. {
                continue;
            }
            app.update_window(handle, |_, w, cx| w.click("search", cx))
                .unwrap();
            app.background_executor.run_until_parked();
            app.update_window(handle, |_, w, cx| {
                w.render_frame(cx);
                w.input("limpr periodo", cx);
            })
            .unwrap();
            app.background_executor.run_until_parked();
            app.update_window(handle, |_, w, cx| {
                w.render_frame(cx);
                w.press("enter", cx);
            })
            .unwrap();
            app.background_executor.run_until_parked();
            app.update_window(handle, |_, w, cx| {
                w.render_frame(cx);
                assert!(!view.read(cx).palette);
                assert_eq!(view.read(cx).range, DateRange::default());
                assert_eq!(view.read(cx).runs, 2);
                assert!(view.read(cx).trigger.is_focused(w));
                w.press("ctrl-k", cx);
                assert!(view.read(cx).palette);
                w.press("escape", cx);
                assert!(!view.read(cx).palette);
                w.press("ctrl-p", cx);
                assert!(view.read(cx).palette);
            })
            .unwrap();
        }
    }
}
