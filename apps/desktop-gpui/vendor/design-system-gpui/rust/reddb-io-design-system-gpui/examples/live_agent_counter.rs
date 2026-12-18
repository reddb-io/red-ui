use reddb_design_system_gpui::{
    Appearance, ButtonStyle, Scheme, TextRole,
    automation::{LiveSession, Runner},
    gpui::{
        AppContext as _, Context, InteractiveElement as _, IntoElement, ParentElement as _, Render,
        Role, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Counter {
    appearance: Appearance,
    count: u32,
    agent: Option<LiveSession>,
    failed: bool,
}

impl Render for Counter {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let toggle = appearance
            .button(
                "agent-mode",
                if self.agent.is_some() {
                    "Desativar modo agente"
                } else {
                    "Ativar modo agente"
                },
                ButtonStyle::Outline,
                None,
            )
            .toggled(self.agent.is_some())
            .on_click(cx.listener(|view, _, window, cx| {
                view.failed = false;
                if view.agent.take().is_none() {
                    match Runner::new("counter", "counter")
                        .allow_clicks(["increment".into()])
                        .allow_live_observation(["total".into()])
                        .start_live(window, &view.appearance, cx)
                    {
                        Ok(session) => view.agent = Some(session),
                        Err(_) => view.failed = true,
                    }
                }
                cx.notify();
            }));
        let copy = self.agent.as_ref().map(|_| {
            appearance
                .button(
                    "copy-agent-access",
                    "Copiar acesso",
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(|view, _, _, cx| {
                    if let Some(session) = &view.agent {
                        session.copy_access(cx);
                    }
                }))
        });
        let error = self.failed.then(|| {
            appearance
                .text(TextRole::Caption)
                .id("agent-error")
                .role(Role::Status)
                .child("Falha ao ativar o modo agente.")
        });
        let total = format!("Total: {}", self.count);
        appearance
            .canvas()
            .size_full()
            .flex()
            .flex_col()
            .gap(appearance.spatial().gap_md())
            .p(appearance.spatial().layout_gap_md())
            .child(
                div()
                    .flex()
                    .gap(appearance.spatial().gap_md())
                    .child(toggle)
                    .children(copy),
            )
            .children(error)
            .child(
                div()
                    .id("counter")
                    .test_support()
                    .flex()
                    .flex_col()
                    .gap(appearance.spatial().gap_md())
                    .child(
                        appearance
                            .text(TextRole::Body)
                            .id("total")
                            .test_support()
                            .role(Role::Status)
                            .aria_label(total.clone())
                            .child(total),
                    )
                    .child(
                        appearance
                            .button("increment", "Adicionar item", ButtonStyle::Primary, None)
                            .on_click(cx.listener(|view, _, _, cx| {
                                view.count += 1;
                                cx.notify();
                            })),
                    ),
            )
    }
}

fn main() {
    reddb_design_system_gpui::run(Scheme::Light, |cx, appearance| {
        let extent = size(px(520.), px(300.));
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                ..Default::default()
            },
            cx,
            |_, cx| {
                cx.new(|_| Counter {
                    appearance,
                    count: 0,
                    agent: None,
                    failed: false,
                })
            },
        )
        .expect("open the counter window");
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit();
            }
        })
        .detach();
        cx.activate(true);
    });
}
