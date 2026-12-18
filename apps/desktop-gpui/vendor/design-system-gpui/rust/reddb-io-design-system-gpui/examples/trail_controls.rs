use reddb_design_system_gpui::{
    automation::Runner,
    base::{
        Appearance, BreadcrumbItem, BreadcrumbOverflow, Breadcrumbs, ButtonStyle, Density, Scheme,
        StepItem, StepLabels, StepState, Steps,
    },
    gpui::{
        App, AppContext as _, ClickEvent, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, SharedString, Styled as _, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Trails {
    appearance: Appearance,
    narrow: bool,
    wrap: bool,
    destination: Option<SharedString>,
}

impl Trails {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            narrow: false,
            wrap: false,
            destination: None,
        }
    }
}

fn more_trigger() -> ElementId {
    let more = ElementId::from((ElementId::from("organization"), "more"));
    (more, "trigger").into()
}

impl Render for Trails {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let on_visit = || {
            let route = cx.listener(|view, destination: &SharedString, _, cx| {
                view.destination = Some(destination.clone());
                cx.notify();
            });
            move |href: &str, _: &ClickEvent, window: &mut Window, cx: &mut App| {
                route(&SharedString::from(href.to_owned()), window, cx);
            }
        };
        let crumbs = Breadcrumbs::new(
            appearance,
            "organization",
            "Localização",
            [
                BreadcrumbItem::new("home", "Início").href("app://home"),
                BreadcrumbItem::new("department", "Administração da organização")
                    .href("app://department"),
                BreadcrumbItem::new("policies", "Políticas de acesso e segurança"),
                BreadcrumbItem::new("database", "Bancos")
                    .current()
                    .href("app://ignored"),
            ],
        )
        .on_navigate(on_visit())
        .labels("Mais", "Página atual")
        .overflow(if self.wrap {
            BreadcrumbOverflow::Wrap
        } else {
            BreadcrumbOverflow::Collapse
        });
        let steps = Steps::new(
            appearance,
            "setup",
            "Configuração",
            [
                StepItem::new("account", "Conta", StepState::Complete).href("app://account"),
                StepItem::new("region", "Região", StepState::Current).href("app://ignored"),
                StepItem::new("review", "Revisão", StepState::Upcoming).href("app://review"),
                StepItem::new("permissions", "Permissões", StepState::Upcoming),
            ],
        )
        .state_labels(StepLabels {
            complete: "Concluída".into(),
            current: "Etapa atual".into(),
            upcoming: "Próxima etapa".into(),
        })
        .on_navigate(on_visit());
        appearance.canvas().size_full().child(
            div()
                .id("trails")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .gap(appearance.spatial().gap_md())
                .child(
                    div()
                        .w(px(if self.narrow { 258. } else { 640. }))
                        .max_w_full()
                        .child(crumbs),
                )
                .child(steps)
                .child(
                    div()
                        .flex()
                        .gap(appearance.spatial().gap_md())
                        .child(
                            appearance
                                .button("narrow", "Estreitar", ButtonStyle::Outline, None)
                                .on_click(cx.listener(|view, _, _, cx| {
                                    view.narrow = true;
                                    cx.notify();
                                })),
                        )
                        .child(
                            appearance
                                .button("wrap", "Quebrar linhas", ButtonStyle::Outline, None)
                                .on_click(cx.listener(|view, _, _, cx| {
                                    view.wrap = true;
                                    cx.notify();
                                })),
                        ),
                ),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "trails" => Scheme::ALL
            .into_iter()
            .find(|item| item.key() == scheme)
            .zip(Density::ALL.into_iter().find(|item| item.key() == density)),
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: trail_controls --agent trails <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(700.), px(450.));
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
                cx.new(|_| Trails::new(appearance.region(Some(density))))
            },
        )
        .expect("open trail controls");
        Runner::new("trails", "trails")
            .allow_clicks([
                more_trigger(),
                "home".into(),
                "department".into(),
                "account".into(),
                "review".into(),
                "narrow".into(),
                "wrap".into(),
            ])
            .with_details(move |_, _, cx| {
                serde_json::json!({
                    "density": density.key(),
                    "destination": view.read(cx).destination.as_deref(),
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
    fn synced_trails_preserve_current_items_and_recover_hidden_links() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(700.), px(450.)),
                    })),
                    show: false,
                    focus: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Trails::new(appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let trigger = more_trigger();
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        *view = Trails::new(view.appearance.region(Some(density)));
                        cx.notify();
                    });
                    window.render_frame(cx);
                    window.render_frame(cx);
                    assert!(window.try_find(trigger.clone()).is_none());
                    assert_eq!(window.find("organization").role(), Some(Role::Navigation));
                    assert_eq!(window.find("region").label(), Some("Região, Etapa atual"));
                    assert_eq!(window.find("region").role(), Some(Role::ListItem));
                    assert_eq!(window.find("account").role(), Some(Role::Link));
                    window.click("account", cx);
                    view.update(cx, |view, cx| {
                        view.destination = None;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    window.press("enter", cx);
                    assert_eq!(view.read(cx).destination.as_deref(), Some("app://account"));
                    window.click("narrow", cx);
                    window.render_frame(cx);
                    window.render_frame(cx);
                    assert_eq!(
                        window.find("database").label(),
                        Some("Bancos, Página atual")
                    );
                    assert!(window.try_find("department").is_none());
                    assert_eq!(window.find(trigger.clone()).label(), Some("Mais"));
                    window.click(trigger.clone(), cx);
                    window.render_frame(cx);
                    assert_eq!(window.find("department").role(), Some(Role::Link));
                    window.click("department", cx);
                    assert_eq!(
                        view.read(cx).destination.as_deref(),
                        Some("app://department")
                    );
                    window.render_frame(cx);
                    assert!(window.try_find("department").is_none());
                    window.click("wrap", cx);
                    window.render_frame(cx);
                    assert!(window.try_find(trigger.clone()).is_none());
                    assert_eq!(window.find("policies").role(), Some(Role::ListItem));
                    assert!(
                        window.find("department").bounds().top()
                            > window.find("home").bounds().top()
                            || window.find("policies").bounds().top()
                                > window.find("home").bounds().top()
                    );
                }
            }
        })
        .unwrap();
    }
}
