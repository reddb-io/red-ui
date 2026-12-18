use reddb_design_system_gpui::{
    automation::Runner,
    base::{Appearance, ButtonStyle, Density, Link, LinkPreview, Scheme},
    gpui::{
        AppContext as _, Context, InteractiveElement as _, IntoElement, ParentElement as _, Render,
        SharedString, Styled as _, TestSupportExt as _, Window, WindowBounds, WindowOptions, div,
        open_window, px, size,
    },
};
use std::time::Duration;

const OPEN_DELAY: Duration = Duration::from_millis(100);
const CLOSE_DELAY: Duration = Duration::from_millis(70);

struct Links {
    appearance: Appearance,
    destination: Option<SharedString>,
    visits: usize,
}

impl Links {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            destination: None,
            visits: 0,
        }
    }
}

impl Render for Links {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let link = |id, label, href| {
            let visit = cx.listener(|view, href: &SharedString, _, cx| {
                view.destination = Some(href.clone());
                view.visits += 1;
                cx.notify();
            });
            Link::new(appearance, id, label, href, move |href, _, window, cx| {
                visit(&SharedString::from(href.to_owned()), window, cx)
            })
        };
        appearance.canvas().size_full().child(
            div()
                .id("links")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .items_start()
                .p(appearance.spatial().layout_gap_sm())
                .gap(appearance.spatial().layout_gap_sm())
                .child(appearance.button("outside", "Área externa", ButtonStyle::Outline, None))
                .child(div().flex_1())
                .child(link("guide", "Guia de início", "app://guide"))
                .child(
                    LinkPreview::new(
                        "documentation",
                        link("docs", "Documentação", "app://docs"),
                        "Prévia da documentação",
                        "Guias e referência para trabalhar com o RedDB.",
                    )
                    .delays(OPEN_DELAY, CLOSE_DELAY),
                )
                .child(link("locked", "Link indisponível", "app://locked").disabled(true)),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "links" => Scheme::ALL
            .into_iter()
            .find(|item| item.key() == scheme)
            .zip(Density::ALL.into_iter().find(|item| item.key() == density)),
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: link_controls --agent links <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(500.), px(360.));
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
                cx.new(|_| Links::new(appearance.region(Some(density))))
            },
        )
        .expect("open link controls");
        Runner::new("links", "links")
            .allow_clicks(["guide".into(), "docs".into(), "locked".into()])
            .allow_hover(["docs".into(), "outside".into(), "locked".into()])
            .with_details(move |_, _, cx| {
                let view = view.read(cx);
                serde_json::json!({
                    "density": density.key(),
                    "destination": view.destination.as_deref(),
                    "visits": view.visits,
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
        automation::{Action, Automation, Control, Observation},
        gpui::{
            self, Bounds, ElementId, HeadlessAppContext, Role, point,
            test::{TestEventExt as _, TestWindowExt as _},
        },
    };
    use std::sync::Arc;

    fn target<'a>(observation: &'a Observation, id: &str) -> &'a Control {
        observation
            .controls
            .iter()
            .find(|control| control.id == id)
            .unwrap()
    }

    #[test]
    fn synced_links_preview_and_navigate_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(500.), px(360.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Links::new(appearance)),
            )
            .unwrap()
        });
        let panel = ElementId::from((ElementId::from("documentation"), "panel"));
        for scheme in Scheme::ALL {
            for density in Density::ALL {
                let mut automation = app
                    .update_window(handle, |_, window, cx| {
                        view.update(cx, |view, cx| {
                            view.appearance.set_scheme(scheme, cx);
                            view.appearance = view.appearance.region(Some(density));
                            view.destination = None;
                            view.visits = 0;
                            cx.notify();
                        });
                        let default = Automation::new(window, "links")
                            .observe(window, cx)
                            .unwrap();
                        assert!(!target(&default, "docs").can_click);
                        let mut automation = Automation::new(window, "links")
                            .allow_clicks(["docs".into(), "locked".into()])
                            .allow_hover(["docs".into(), "locked".into(), "outside".into()]);
                        let frame = automation.observe(window, cx).unwrap();
                        let docs = target(&frame, "docs");
                        assert_eq!(docs.role, Some(Role::Link));
                        assert_eq!(docs.label.as_deref(), Some("Documentação"));
                        assert_eq!(
                            docs.height,
                            view.read(cx).appearance.spatial().control_height_md().as_f32()
                        );
                        assert!(!target(&frame, "guide").can_click);
                        let locked = target(&frame, "locked");
                        assert_eq!(locked.disabled, Some(true));
                        assert!(!locked.can_click && !locked.can_hover);
                        assert!(window.try_find(panel.clone()).is_none());
                        automation
                            .act(Action::Hover(docs.target), window, cx)
                            .unwrap();
                        automation
                    })
                    .unwrap();
                app.run_until_parked();
                app.advance_clock(OPEN_DELAY);
                app.run_until_parked();
                app.update_window(handle, |_, window, cx| {
                    let frame = automation.observe(window, cx).unwrap();
                    assert_eq!(
                        target(&frame, "documentation-panel").role,
                        Some(Role::Dialog)
                    );
                    let preview = window.find(panel.clone());
                    assert_eq!(preview.label(), Some("Prévia da documentação"));
                    assert!(preview.bounds().bottom() <= window.find("docs").bounds().top());
                    assert_eq!(view.read(cx).visits, 0);
                    automation
                        .act(Action::Click(target(&frame, "docs").target), window, cx)
                        .unwrap();
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    assert_eq!(view.read(cx).destination.as_deref(), Some("app://docs"));
                    window.press("space", cx);
                    assert_eq!(view.read(cx).visits, 1);
                    window.press("enter", cx);
                    assert_eq!(view.read(cx).visits, 2);
                    let center = window.find(panel.clone()).bounds().center();
                    window.pointer_move(center, None, cx);
                })
                .unwrap();
                app.run_until_parked();
                app.advance_clock(CLOSE_DELAY);
                app.run_until_parked();
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    assert!(window.try_find(panel.clone()).is_some());
                    window.press("escape", cx);
                    let frame = automation.observe(window, cx).unwrap();
                    assert!(window.try_find(panel.clone()).is_none());
                    assert_eq!(window.find("docs").focused(), Some(true));
                    automation
                        .act(Action::Hover(target(&frame, "docs").target), window, cx)
                        .unwrap();
                })
                .unwrap();
                app.run_until_parked();
                app.advance_clock(OPEN_DELAY);
                app.run_until_parked();
                app.update_window(handle, |_, window, cx| {
                    let frame = automation.observe(window, cx).unwrap();
                    assert!(window.try_find(panel.clone()).is_some());
                    automation
                        .act(Action::Hover(target(&frame, "outside").target), window, cx)
                        .unwrap();
                })
                .unwrap();
                app.run_until_parked();
                app.advance_clock(CLOSE_DELAY);
                app.run_until_parked();
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    assert!(window.try_find(panel.clone()).is_none());
                })
                .unwrap();
            }
        }
    }
}
