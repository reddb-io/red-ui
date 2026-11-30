use reddb_design_system_gpui::{
    Appearance, ButtonStyle, Scheme,
    automation::Runner,
    gpui::{
        AppContext as _, Context, InteractiveElement as _, IntoElement, ParentElement as _, Render,
        Role, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Counter {
    appearance: Appearance,
    count: u32,
}

impl Render for Counter {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let total = format!("Total: {}", self.count);
        self.appearance
            .canvas()
            .size_full()
            .child(
                div()
                    .id("counter")
                    .test_support()
                    .child(
                        self.appearance
                            .button("increment", "Adicionar item", ButtonStyle::Primary, None)
                            .on_click(cx.listener(|view, _, _, cx| {
                                view.count += 1;
                                cx.notify();
                            })),
                    )
                    .child(
                        div()
                            .id("total")
                            .test_support()
                            .role(Role::Status)
                            .aria_label(total.clone())
                            .child(total),
                    ),
            )
            .child(self.appearance.button(
                "outside",
                "Fora do contador",
                ButtonStyle::Outline,
                None,
            ))
    }
}

fn main() -> std::process::ExitCode {
    if !std::env::args_os().skip(1).eq([
        std::ffi::OsStr::new("--agent"),
        std::ffi::OsStr::new("counter"),
    ]) {
        eprintln!("usage: agent_counter --agent counter");
        return std::process::ExitCode::from(2);
    }
    reddb_design_system_gpui::run(Scheme::Light, |cx, appearance| {
        let extent = size(px(520.), px(300.));
        let (window, _) = open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                show: false,
                focus: false,
                ..Default::default()
            },
            cx,
            |window, cx| {
                window.resize(extent);
                cx.new(|_| Counter {
                    appearance: appearance.clone(),
                    count: 0,
                })
            },
        )
        .expect("open the counter test window");
        Runner::new("counter", "counter")
            .allow_clicks(["increment".into()])
            .serve(window, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}
