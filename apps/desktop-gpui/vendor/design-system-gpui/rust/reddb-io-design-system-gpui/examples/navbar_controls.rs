use reddb_design_system_gpui::{
    automation::Runner,
    base::{Appearance, ButtonStyle, Density, Link, Navbar, Scheme},
    gpui::{
        App, AppContext as _, ClickEvent, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, SharedString, Styled as _, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Mastheads {
    appearance: Appearance,
    visited: Option<SharedString>,
}

impl Render for Mastheads {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let on_visit = || {
            let route = cx.listener(|view, route: &SharedString, _, cx| {
                view.visited = Some(route.clone());
                cx.notify();
            });
            move |href: &str, _: &ClickEvent, window: &mut Window, cx: &mut App| {
                route(&SharedString::from(href.to_owned()), window, cx);
            }
        };
        appearance.canvas().size_full().child(
            div()
                .id("mastheads")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .gap(appearance.spatial().gap_md())
                .child(
                    Navbar::new(appearance, "products", "Produtos")
                        .logo_link("Início RedDB", "app://home", on_visit())
                        .links([Link::new(
                            appearance,
                            "queries",
                            "Consultas",
                            "app://queries",
                            on_visit(),
                        )])
                        .actions(appearance.button(
                            "prefs",
                            "Preferências",
                            ButtonStyle::Outline,
                            None,
                        )),
                )
                .child(
                    Navbar::new(appearance, "tools", "Ferramentas")
                        .links([Link::new(
                            appearance,
                            "local-queries",
                            "Consultas locais",
                            "app://local",
                            on_visit(),
                        )])
                        .actions(appearance.button(
                            "local-prefs",
                            "Preferências",
                            ButtonStyle::Outline,
                            None,
                        )),
                )
                .child(Navbar::new(appearance, "identity", "Identidade").logo(true)),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "mastheads" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: navbar_controls --agent mastheads <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(620.), px(280.));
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
                cx.new(|_| Mastheads {
                    appearance: appearance.region(Some(density)),
                    visited: None,
                })
            },
        )
        .expect("open navbar controls");
        Runner::new("mastheads", "mastheads")
            .allow_clicks([
                (ElementId::from("products"), "logo").into(),
                "queries".into(),
                "local-queries".into(),
            ])
            .with_details(move |_, _, cx| {
                serde_json::json!({
                    "density": density.key(),
                    "destination": view.read(cx).visited.as_deref(),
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
        self, Bounds, HeadlessAppContext, Role, point, test::TestWindowExt as _,
    };
    use std::sync::Arc;

    #[test]
    fn synced_desktop_mastheads_share_their_height_and_theme_with_or_without_the_mark() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(620.), px(280.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Mastheads {
                        appearance,
                        visited: None,
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let home = ElementId::from((ElementId::from("products"), "logo"));
            let identity = ElementId::from((ElementId::from("identity"), "logo"));
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.appearance = view.appearance.region(Some(density));
                        view.visited = None;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    let products = window.find("products");
                    assert_eq!(products.role(), Some(Role::Navigation));
                    assert_eq!(
                        products.bounds().size.height,
                        window.find("tools").bounds().size.height
                    );
                    let target_height = view.read(cx).appearance.spatial().control_height_md().max(px(30.));
                    assert_eq!(
                        window.find(home.clone()).bounds().size.height,
                        target_height
                    );
                    assert_eq!(window.find(home.clone()).role(), Some(Role::Link));
                    assert_eq!(window.find(identity.clone()).label(), Some("RedDB"));
                    assert_eq!(window.find(identity.clone()).bounds().size.height, px(30.));
                    let surface = view.read(cx).appearance.palette().navigation.gpui();
                    assert!(
                        window
                            .painted_quads()
                            .iter()
                            .any(|quad| quad.background.as_solid() == Some(surface))
                    );
                    window.click(home.clone(), cx);
                    assert_eq!(view.read(cx).visited.as_deref(), Some("app://home"));
                    window.click("queries", cx);
                    assert_eq!(view.read(cx).visited.as_deref(), Some("app://queries"));
                }
            }
        })
        .unwrap();
    }
}
