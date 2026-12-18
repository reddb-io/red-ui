use reddb_design_system_gpui::{
    automation::Runner,
    base::{
        Appearance, ButtonStyle, Density, Disclosure, EmptyState, EmptyStateSize, IconName, Scheme,
    },
    gpui::{
        AppContext as _, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, Role, StatefulInteractiveElement as _, Styled as _,
        TestSupportExt as _, Window, WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Results {
    appearance: Appearance,
    expanded: bool,
    retries: usize,
}

impl Results {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            expanded: false,
            retries: 0,
        }
    }
}

impl Render for Results {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let details = if self.retries == 0 {
            EmptyState::new(appearance, "empty-results", "Nenhum resultado")
                .description("A busca ainda não retornou itens.")
                .icon(IconName::Database)
                .hint("SELECT * FROM pedidos")
                .action(
                    appearance
                        .button("retry", "Tentar novamente", ButtonStyle::Primary, None)
                        .on_click(cx.listener(|view, _, _, cx| {
                            view.retries += 1;
                            cx.notify();
                        })),
                )
                .into_any_element()
        } else {
            div()
                .id("result")
                .test_support()
                .role(Role::Status)
                .aria_label("1 pedido carregado")
                .child("1 pedido carregado")
                .into_any_element()
        };
        appearance.canvas().size_full().child(
            div()
                .id("results")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .gap(appearance.spatial().layout_gap_sm())
                .child(
                    Disclosure::new(appearance, "details", "Detalhes da busca")
                        .open(self.expanded)
                        .content(details)
                        .on_open_change(cx.listener(|view, open, _, cx| {
                            view.expanded = *open;
                            cx.notify();
                        })),
                )
                .child(
                    Disclosure::new(appearance, "notes", "Notas locais").content(
                        EmptyState::new(appearance, "empty-notes", "Nenhuma nota")
                            .size(EmptyStateSize::Small)
                            .bordered(false),
                    ),
                )
                .child(
                    Disclosure::new(appearance, "unavailable", "Histórico indisponível")
                        .disabled(true)
                        .content("Sem histórico"),
                ),
        )
    }
}

fn trigger_id(id: &'static str) -> ElementId {
    (ElementId::from(id), "trigger").into()
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "results" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: disclosure_controls --agent results <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(640.), px(550.));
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
                cx.new(|_| Results::new(appearance.region(Some(density))))
            },
        )
        .expect("open disclosure controls");
        Runner::new("results", "results")
            .allow_clicks([
                trigger_id("details"),
                trigger_id("notes"),
                trigger_id("unavailable"),
                "retry".into(),
            ])
            .with_details(move |_, _, cx| {
                let view = view.read(cx);
                serde_json::json!({
                    "density": density.key(),
                    "expanded": view.expanded,
                    "retries": view.retries,
                })
            })
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        self, BorderStyle, Bounds, HeadlessAppContext, point,
        test::TestWindowExt as _,
    };
    use std::sync::Arc;

    #[test]
    fn disclosure_and_empty_state_offer_recovery_in_every_appearance() {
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
                        size: size(px(640.), px(550.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Results::new(appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let tokens: serde_json::Value =
                serde_json::from_str(include_str!("../assets/tokens.json")).unwrap();
            for scheme in Scheme::ALL {
                let muted: reddb_design_system_gpui::Color = serde_json::from_value(
                    tokens["measure_colors"][scheme.key()]["muted_surface"].clone(),
                )
                .unwrap();
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        *view = Results::new(view.appearance.region(Some(density)));
                        cx.notify();
                    });
                    window.render_frame(cx);
                    let trigger = trigger_id("details");
                    let global = trigger_id("unavailable");
                    assert_eq!(window.find(trigger.clone()).expanded(), Some(false));
                    assert_eq!(window.find(global).disabled(), Some(true));
                    assert_eq!(
                        window.find(trigger.clone()).bounds().size.height,
                        view.read(cx).appearance.spatial().control_height_md()
                    );
                    assert!(window.try_find("empty-results").is_none());
                    window.click(trigger.clone(), cx);
                    assert_eq!(window.find(trigger.clone()).focused(), Some(true));
                    assert_eq!(window.find(trigger).expanded(), Some(true));
                    assert_eq!(window.find("empty-results").role(), Some(Role::Region));
                    assert_eq!(
                        window.find("empty-results").label(),
                        Some("Nenhum resultado")
                    );
                    let state = window.find("empty-results").bounds();
                    let action = window.find("retry").bounds();
                    assert!(state.contains(&action.center()));
                    let border = muted.gpui();
                    assert!(window.painted_quads().iter().any(|quad| {
                        quad.border_style == BorderStyle::Dashed
                            && quad.border_color == border
                            && quad.bounds.size.width.0 > 400.
                    }));
                    window.press("enter", cx);
                    assert!(window.try_find("retry").is_none());
                    window.press("space", cx);
                    window.click("retry", cx);
                    assert_eq!(view.read(cx).retries, 1);
                    assert_eq!(window.find("result").label(), Some("1 pedido carregado"));
                    assert!(window.try_find("empty-results").is_none());
                    window.click(trigger_id("notes"), cx);
                    assert_eq!(window.find("empty-notes").label(), Some("Nenhuma nota"));
                    window.click(trigger_id("notes"), cx);
                    assert!(window.try_find("empty-notes").is_none());
                }
            }
        })
        .unwrap();
    }
}
