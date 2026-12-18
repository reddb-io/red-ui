use reddb_design_system_gpui::{
    automation::Runner,
    base::{Alert, Appearance, Badge, BadgeVariant, ButtonStyle, Density, Scheme, Tone},
    gpui::{
        AppContext as _, Context, InteractiveElement as _, IntoElement, ParentElement as _, Render,
        Styled as _, TestSupportExt as _, Window, WindowBounds, WindowOptions, div, open_window,
        px, size,
    },
};

const MESSAGES: [(Tone, &str, &str); 5] = [
    (Tone::Neutral, "Em espera", "Aguardando uma consulta."),
    (Tone::Info, "Consulta enviada", "A execução começou."),
    (
        Tone::Success,
        "Consulta concluída",
        "Os resultados estão disponíveis.",
    ),
    (
        Tone::Warning,
        "Resultado parcial",
        "Algumas linhas ainda estão carregando.",
    ),
    (
        Tone::Danger,
        "Consulta interrompida",
        "A conexão foi perdida.",
    ),
];

struct Feedback {
    appearance: Appearance,
    message: usize,
}

impl Render for Feedback {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let (tone, title, message) = MESSAGES[self.message];
        appearance.canvas().size_full().child(
            div()
                .id("feedback")
                .test_support()
                .flex()
                .flex_col()
                .gap(appearance.spatial().gap_md())
                .child(
                    Alert::new(appearance, "query-status", message)
                        .title(title)
                        .tone(tone),
                )
                .child(
                    div().flex().gap(appearance.spatial().gap_md()).children(
                        [
                            ("badge-tinted", BadgeVariant::Tinted),
                            ("badge-filled", BadgeVariant::Filled),
                            ("badge-outline", BadgeVariant::Outline),
                        ]
                        .map(|(id, variant)| {
                            Badge::new(appearance, id, "Resultado")
                                .tone(tone)
                                .variant(variant)
                        }),
                    ),
                )
                .child(
                    appearance
                        .button("next-status", "Próximo estado", ButtonStyle::Outline, None)
                        .on_click(cx.listener(|view, _, _, cx| {
                            view.message = (view.message + 1) % MESSAGES.len();
                            cx.notify();
                        })),
                ),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "feedback" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: feedback_controls --agent feedback <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(480.), px(280.));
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
                cx.new(|_| Feedback {
                    appearance: appearance.region(Some(density)),
                    message: 0,
                })
            },
        )
        .expect("open feedback controls");
        Runner::new("feedback", "feedback")
            .allow_clicks(["next-status".into()])
            .with_details(move |_, _, _| serde_json::json!({ "density": density.key() }))
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::automation::Automation;
    use reddb_design_system_gpui::gpui::{
        self, Bounds, HeadlessAppContext, Role, point, test::TestWindowExt as _,
    };
    use std::sync::Arc;

    #[test]
    fn synced_feedback_draws_semantic_surfaces_and_keeps_labels_across_densities() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(480.), px(280.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Feedback {
                        appearance,
                        message: 0,
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let mut automation = Automation::new(window, "feedback");
            for scheme in Scheme::ALL {
                let mut previous_width = px(0.);
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.appearance = view.appearance.region(Some(density));
                        view.message = 0;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    let width = window.find("badge-tinted").bounds().size.width;
                    assert!(width > previous_width);
                    previous_width = width;
                    assert_eq!(window.find("badge-filled").bounds().size.width, width);
                    assert_eq!(window.find("badge-outline").bounds().size.width, width);
                    assert_eq!(window.find("badge-tinted").label(), Some("Resultado"));
                    assert_eq!(window.find("badge-tinted").role(), Some(Role::Label));
                    for (index, (tone, title, message)) in MESSAGES.iter().enumerate() {
                        let status = automation
                            .observe(window, cx)
                            .unwrap()
                            .controls
                            .into_iter()
                            .find(|control| control.id == "query-status")
                            .unwrap();
                        let role = if matches!(tone, Tone::Danger) {
                            Role::Alert
                        } else {
                            Role::Status
                        };
                        assert_eq!(status.role, Some(role));
                        assert_eq!(status.label.as_deref(), Some(*title));
                        assert_eq!(status.description.as_deref(), Some(*message));
                        assert!(!status.can_click);
                        if matches!(tone, Tone::Danger | Tone::Success) {
                            let palette = view.read(cx).appearance.palette();
                            let surface = if matches!(tone, Tone::Danger) {
                                palette.danger_surface
                            } else {
                                palette.success_surface
                            };
                            assert!(window.painted_quads().iter().any(|quad| {
                                quad.background.as_solid() == Some(surface.gpui())
                            }));
                        }
                        if index + 1 < MESSAGES.len() {
                            window.click("next-status", cx);
                            window.render_frame(cx);
                        }
                    }
                }
            }
        })
        .unwrap();
    }
}
