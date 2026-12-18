use reddb_design_system_gpui::{
    automation::Runner,
    base::{Appearance, ButtonStyle, Density, Popover, Scheme, TextRole, Tooltip},
    gpui::{
        AppContext as _, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, Role, StatefulInteractiveElement as _, Styled as _,
        TestSupportExt as _, Window, WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Overlays {
    appearance: Appearance,
    open: bool,
    applied: usize,
}

impl Render for Overlays {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let content_appearance = appearance.clone();
        let apply = cx.listener(|view, _, _, cx| {
            view.applied += 1;
            cx.notify();
        });
        let status = format!("Aplicados: {}", self.applied);
        appearance.canvas().size_full().child(
            div()
                .id("overlays")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .items_start()
                .gap(appearance.spatial().layout_gap_sm())
                .child(
                    div()
                        .flex()
                        .w_full()
                        .justify_between()
                        .items_start()
                        .child(Tooltip::new(
                            appearance,
                            "help",
                            "Ajuda",
                            "Ajusta o relatório",
                        ))
                        .child(appearance.button(
                            "outside",
                            "Área externa",
                            ButtonStyle::Outline,
                            None,
                        )),
                )
                .child(
                    Tooltip::new(appearance, "unavailable", "Bloqueado", "Somente leitura")
                        .disabled(true),
                )
                .child(
                    appearance
                        .text(TextRole::Caption)
                        .id("status")
                        .test_support()
                        .role(Role::Status)
                        .aria_label(status.clone())
                        .child(status),
                )
                .child(div().flex_1())
                .child(
                    Popover::new(appearance, "options", "Opções", "Opções do relatório")
                        .open(self.open)
                        .on_open_change(cx.listener(|view, open: &bool, _, cx| {
                            view.open = *open;
                            cx.notify();
                        }))
                        .content(move |panel, _, _| {
                            let appearance = &content_appearance;
                            div()
                                .flex()
                                .flex_col()
                                .gap(appearance.spatial().gap_md())
                                .child(
                                    appearance
                                        .text(TextRole::Body)
                                        .child("Ajustes do relatório"),
                                )
                                .child(
                                    appearance
                                        .button("apply", "Aplicar", ButtonStyle::Outline, None)
                                        .on_click(move |event, window, cx| {
                                            apply(event, window, cx);
                                            panel.dismiss(window, cx);
                                        }),
                                )
                        }),
                ),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "overlays" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: overlay_controls --agent overlays <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(600.), px(440.));
        let (handle, _) = open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                show: false,
                focus: false,
                ..Default::default()
            },
            cx,
            |window, cx| {
                window.resize(extent);
                cx.new(|_| Overlays {
                    appearance: appearance.region(Some(density)),
                    open: false,
                    applied: 0,
                })
            },
        )
        .expect("open overlay controls");
        Runner::new("overlays", "overlays")
            .allow_clicks([
                (ElementId::from("options"), "trigger").into(),
                "apply".into(),
                "outside".into(),
            ])
            .allow_hover([
                (ElementId::from("help"), "trigger").into(),
                (ElementId::from("unavailable"), "trigger").into(),
                "outside".into(),
            ])
            .with_details(move |_, _, _| serde_json::json!({ "density": density.key() }))
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::{
        automation::{Action, Automation, Error},
        gpui::{
            self, Bounds, HeadlessAppContext,
            component::ActiveTheme as _,
            point,
            test::{TestEventExt as _, TestQueryExt as _, TestWindowExt as _},
        },
    };
    use std::sync::Arc;

    #[test]
    fn synced_overlays_flip_restore_focus_and_expose_semantics_in_every_appearance() {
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
                        size: size(px(600.), px(440.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Overlays {
                        appearance,
                        open: false,
                        applied: 0,
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let label = |group, name| ElementId::from((ElementId::from(group), name));
            let trigger = label("options", "trigger");
            let panel = label("options", "panel");
            let help = label("help", "trigger");
            let hint = label("help", "hint");
            let disabled = label("unavailable", "trigger");
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.appearance = view.appearance.region(Some(density));
                        cx.notify();
                    });
                    let mut agent = Automation::new(window, "overlays")
                        .allow_clicks([trigger.clone(), "apply".into()])
                        .allow_hover([help.clone(), disabled.clone(), "outside".into()]);
                    let snapshot = agent.observe(window, cx).unwrap();
                    let help_control = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "help-trigger")
                        .unwrap();
                    assert_eq!(
                        help_control.description.as_deref(),
                        Some("Ajusta o relatório")
                    );
                    let unavailable = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "unavailable-trigger")
                        .unwrap();
                    assert_eq!(
                        agent.act(Action::Hover(unavailable.target), window, cx),
                        Err(Error::NotActionable)
                    );
                    assert!(window.try_find(hint.clone()).is_none());
                    agent
                        .act(Action::Hover(help_control.target), window, cx)
                        .unwrap();
                    let tip = window.try_find(hint.clone()).unwrap_or_else(|| {
                        panic!(
                            "hover did not show the hint in {} {}",
                            scheme.key(),
                            density.key()
                        )
                    });
                    assert_eq!(tip.role(), Some(Role::Tooltip));
                    assert_eq!(tip.label(), Some("Ajusta o relatório"));
                    assert_eq!(
                        tip.bounds().size.height,
                        view.read(cx).appearance.spatial().control_height_md()
                    );
                    let color = cx.theme().popover;
                    assert!(
                        window
                            .painted_quads()
                            .iter()
                            .any(|quad| quad.background.as_solid() == Some(color))
                    );
                    // The trigger is at the top of the viewport, so the hint flips below it.
                    assert!(tip.bounds().top() >= window.find(help.clone()).bounds().bottom());
                    window.pointer_move(tip.bounds().center(), None, cx);
                    assert!(window.try_find(hint.clone()).is_some());
                    window.press("escape", cx);
                    assert!(window.try_find(hint.clone()).is_none());
                    window.hover("outside", cx);

                    // Focus opens the hint independently of pointer location.
                    window.blur(cx);
                    window.render_frame(cx);
                    window.press("tab", cx);
                    window.render_frame(cx);
                    assert!(window.find(help.clone()).focused().unwrap_or(false));
                    assert!(window.try_find(hint.clone()).is_some());
                    window.press("escape", cx);
                    assert!(window.try_find(hint.clone()).is_none());

                    let snapshot = agent.observe(window, cx).unwrap();
                    let options = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "options-trigger")
                        .unwrap();
                    assert_eq!(options.expanded, Some(false));
                    agent
                        .act(Action::Click(options.target), window, cx)
                        .unwrap();
                    let dialog = window.find(panel.clone());
                    assert_eq!(dialog.role(), Some(Role::Dialog));
                    assert_eq!(dialog.label(), Some("Opções do relatório"));
                    assert_eq!(dialog.focused(), Some(true));
                    assert!(
                        dialog.bounds().bottom() <= window.find(trigger.clone()).bounds().top()
                    );
                    window.press("tab", cx);
                    assert_eq!(window.find("apply").focused(), Some(true));
                    window.press("tab", cx);
                    assert_eq!(window.find(panel.clone()).focused(), Some(true));

                    window.press("escape", cx);
                    assert!(window.try_find(panel.clone()).is_none());
                    assert_eq!(window.find(trigger.clone()).focused(), Some(true));

                    window.press("enter", cx);
                    assert_eq!(window.find(trigger.clone()).expanded(), Some(true));
                    window.click("outside", cx);
                    assert_eq!(window.find(trigger.clone()).expanded(), Some(false));
                    window.click(trigger.clone(), cx);
                    window.click("apply", cx);
                    assert_eq!(window.find(trigger.clone()).expanded(), Some(false));
                    assert!(
                        window
                            .find_by_label(&format!("Aplicados: {}", view.read(cx).applied))
                            .visible()
                    );
                }
            }
        })
        .unwrap();
    }
}
