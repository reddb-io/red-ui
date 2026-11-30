use reddb_design_system_gpui::base::{Appearance, ButtonStyle, Scheme, TextRole};
use reddb_design_system_gpui::gpui::{
    AppContext, Context, IntoElement, ParentElement, Render, Window, WindowOptions, open_window,
};
use reddb_design_system_gpui::run;

struct Welcome {
    appearance: Appearance,
}

impl Render for Welcome {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        appearance.canvas().child(
            appearance
                .button("details", "Ver detalhes", ButtonStyle::Primary, None)
                .on_click(cx.listener(|view, _, window, cx| {
                    view.appearance
                        .open_dialog(window, cx, "Detalhes", |appearance| {
                            appearance
                                .text(TextRole::Body)
                                .child("Conteúdo fornecido pela aplicação.")
                        });
                })),
        )
    }
}

fn main() {
    run(Scheme::Light, |cx, appearance| {
        open_window(WindowOptions::default(), cx, |_, cx| {
            cx.new(|_| Welcome { appearance })
        })
        .expect("open the RedDB quickstart window");
        cx.activate(true);
    });
}
