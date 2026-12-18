use reddb_design_system_gpui::{
    automation::Runner,
    base::{Appearance, ButtonStyle, Density, Dialog, Drawer, DrawerSide, Scheme},
    gpui::{
        AppContext as _, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, Styled as _, TestSupportExt as _, Window, WindowBounds,
        WindowOptions, div, open_window, px, size,
    },
};

const WIDTH: f32 = 760.;
const HEIGHT: f32 = 520.;

fn part(id: &'static str, name: &'static str) -> ElementId {
    (ElementId::from(id), name).into()
}

struct Modals {
    appearance: Appearance,
    side: DrawerSide,
    drawer_open: bool,
    applied: usize,
    inspected: usize,
    background_clicks: usize,
}

impl Modals {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            side: DrawerSide::Right,
            drawer_open: false,
            applied: 0,
            inspected: 0,
            background_clicks: 0,
        }
    }
}

impl Render for Modals {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let modal_appearance = appearance.clone();
        let drawer_appearance = appearance.clone();
        let apply = cx.listener(|view, _, _, cx| {
            view.applied += 1;
            cx.notify();
        });
        let close_settings = cx.listener(|view, _, _, cx| {
            view.drawer_open = false;
            cx.notify();
        });
        appearance.canvas().size_full().child(
            div()
                .id("modals")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .items_start()
                .p(appearance.spatial().layout_gap_sm())
                .gap(appearance.spatial().gap_md())
                .child(
                    appearance
                        .button("background", "Área externa", ButtonStyle::Outline, None)
                        .on_click(cx.listener(|view, _, _, cx| {
                            view.background_clicks += 1;
                            cx.notify();
                        })),
                )
                .child(
                    Dialog::new(appearance, "report", "Revisar relatório")
                        .trigger("Abrir revisão")
                        .description("Confira os dados antes de aplicar.")
                        .close_label(Some("Fechar revisão".into()))
                        .content(
                            appearance
                                .button("inspect", "Conferir dados", ButtonStyle::Outline, None)
                                .on_click(cx.listener(|view, _, _, cx| {
                                    view.inspected += 1;
                                    cx.notify();
                                })),
                        )
                        .actions(move |panel, _, _| {
                            modal_appearance
                                .button("apply", "Aplicar relatório", ButtonStyle::Primary, None)
                                .on_click(move |event, window, cx| {
                                    apply(event, window, cx);
                                    panel.dismiss(window, cx);
                                })
                        }),
                )
                .child(Drawer::new(
                    Dialog::new(appearance, "settings", "Configurações do relatório")
                        .trigger("Abrir configurações")
                        .description("Ajuste as preferências desta janela.")
                        .dismissible(false)
                        .close_label(Some("Fechar configurações".into()))
                        .open(self.drawer_open)
                        .on_open_change(cx.listener(|view, open: &bool, _, cx| {
                            view.drawer_open = *open;
                            cx.notify();
                        }))
                        .actions(move |_, _, _| {
                            drawer_appearance
                                .button(
                                    "done",
                                    "Concluir configurações",
                                    ButtonStyle::Primary,
                                    None,
                                )
                                .on_click(close_settings)
                        }),
                    self.side,
                )),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "modals" => Scheme::ALL
            .into_iter()
            .find(|item| item.key() == scheme)
            .zip(Density::ALL.into_iter().find(|item| item.key() == density)),
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: modal_controls --agent modals <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(WIDTH), px(HEIGHT));
        let (handle, view) = open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                show: false,
                focus: false,
                ..Default::default()
            },
            cx,
            |window, cx| {
                window.resize(extent);
                cx.new(|_| Modals::new(appearance.region(Some(density))))
            },
        )
        .expect("open modal controls");
        Runner::new("modals", "modals")
            .allow_clicks([
                part("report", "trigger"),
                part("report", "close"),
                part("settings", "trigger"),
                part("settings", "close"),
                "inspect".into(),
                "apply".into(),
                "done".into(),
                "background".into(),
            ])
            .with_details(move |_, _, cx| {
                let view = view.read(cx);
                serde_json::json!({
                    "density": density.key(),
                    "drawer_open": view.drawer_open,
                    "applied": view.applied,
                    "inspected": view.inspected,
                    "background_clicks": view.background_clicks,
                })
            })
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::{
        automation::Automation,
        gpui::{self, Bounds, HeadlessAppContext, Role, point, test::TestWindowExt as _},
    };
    use std::sync::Arc;

    fn assert_near(actual: gpui::Pixels, expected: gpui::Pixels) {
        assert!(
            (actual - expected).abs() <= px(0.5),
            "{actual:?} differs from {expected:?}"
        );
    }

    #[test]
    fn synced_dialog_and_drawer_share_modal_focus_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            // Measure the settled layout and colours, independent of the entry animation.
            let appearance = Appearance::initialize(cx, Scheme::Light)
                .with_motion(reddb_design_system_gpui::MotionLevel::Calm);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(WIDTH), px(HEIGHT)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Modals::new(appearance)),
            )
            .unwrap()
        });
        let report_trigger = part("report", "trigger");
        let report_panel = part("report", "panel");
        let drawer_trigger = part("settings", "trigger");
        let drawer_panel = part("settings", "panel");
        for scheme in Scheme::ALL {
            for (density, side) in Density::ALL.into_iter().zip([
                DrawerSide::Right,
                DrawerSide::Left,
                DrawerSide::Top,
                DrawerSide::Bottom,
            ]) {
                app.update_window(handle, |_, window, cx| {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.appearance = view.appearance.region(Some(density));
                        view.side = side;
                        view.inspected = 0;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    assert!(window.try_find(report_panel.clone()).is_none());
                    window.click(report_trigger.clone(), cx);
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    let frame = Automation::new(window, "modals")
                        .observe(window, cx)
                        .unwrap();
                    assert!(frame.controls.iter().any(|item| {
                        item.role == Some(Role::Dialog)
                            && item.label.as_deref() == Some("Revisar relatório")
                    }));
                    let modal = window.find(report_panel.clone());
                    assert_eq!(modal.focused(), Some(true));
                    assert_near(modal.bounds().center().x, px(WIDTH / 2.));
                    assert_near(modal.bounds().center().y, px(HEIGHT / 2.));
                    let mut used_enter = false;
                    for key in ["tab", "tab", "tab", "tab", "shift-tab"] {
                        window.press(key, cx);
                        window.render_frame(cx);
                        assert!(
                            [part("report", "close"), "inspect".into(), "apply".into()]
                                .into_iter()
                                .any(|id| window.find(id).focused() == Some(true))
                        );
                        if !used_enter && window.find("inspect").focused() == Some(true) {
                            window.press("enter", cx);
                            used_enter = true;
                        }
                    }
                    assert_eq!(view.read(cx).inspected, 1);
                    window.press("escape", cx);
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    assert!(window.try_find(report_panel.clone()).is_none());
                    assert_eq!(window.find(report_trigger.clone()).focused(), Some(true));
                    window.click(drawer_trigger.clone(), cx);
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    let frame = Automation::new(window, "modals")
                        .observe(window, cx)
                        .unwrap();
                    assert!(frame.controls.iter().any(|item| {
                        item.role == Some(Role::Dialog)
                            && item.label.as_deref() == Some("Configurações do relatório")
                    }));
                    let drawer = window.find(drawer_panel.clone());
                    assert_eq!(drawer.focused(), Some(true));
                    let bounds = drawer.bounds();
                    match side {
                        DrawerSide::Right => assert_near(bounds.right(), px(WIDTH)),
                        DrawerSide::Left => assert_near(bounds.left(), px(0.)),
                        DrawerSide::Top => assert_near(bounds.top(), px(0.)),
                        DrawerSide::Bottom => assert_near(bounds.bottom(), px(HEIGHT)),
                    }
                    assert_eq!(
                        window.find(part("settings", "close")).bounds().size.height,
                        view.read(cx).appearance.spatial().control_height_md()
                    );
                    window.click("done", cx);
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    assert!(window.try_find(drawer_panel.clone()).is_none());
                    assert_eq!(window.find(drawer_trigger.clone()).focused(), Some(true));
                })
                .unwrap();
            }
        }
    }
}
