use reddb_design_system_gpui::{
    automation::Runner,
    base::{
        Appearance, ButtonStyle, Checkbox, CheckboxState, Density, DescriptionList,
        DescriptionListGap, DescriptionListItem, Fieldset, Link, Scheme,
    },
    gpui::{
        App, AppContext as _, ClickEvent, Context, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, SharedString, Styled as _, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, base::Disableable as _, div, open_window, px, size,
    },
};

const HELP: &str = "Preferência aplicada à próxima execução.";
const ERROR: &str = "Revise as preferências pendentes.";

struct Preferences {
    appearance: Appearance,
    locked: bool,
    narrow: bool,
    saves: usize,
    destination: Option<SharedString>,
}

impl Preferences {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            locked: false,
            narrow: false,
            saves: 0,
            destination: None,
        }
    }
}

impl Render for Preferences {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let save = cx.listener(|view, _: &ClickEvent, _, cx| {
            view.saves += 1;
            cx.notify();
        });
        let visit = cx.listener(|view, destination: &SharedString, _, cx| {
            view.destination = Some(destination.clone());
            cx.notify();
        });
        let mut fieldset = Fieldset::new(appearance, "preferences", "Preferências de execução")
            .help(HELP)
            .disabled(self.locked);
        if self.saves == 0 {
            fieldset = fieldset.error(ERROR);
        }
        let fieldset = fieldset.controls({
            let appearance = appearance.clone();
            move |state| {
                [
                    Checkbox::new(
                        &appearance,
                        "background",
                        "Executar em segundo plano",
                        CheckboxState::Unchecked,
                    )
                    .disabled(state.disabled())
                    .into_any_element(),
                    appearance
                        .button("save", "Salvar preferências", ButtonStyle::Primary, None)
                        .disabled(state.disabled())
                        .on_click(save)
                        .into_any_element(),
                ]
            }
        });
        let details = DescriptionList::new(
            appearance,
            "details",
            "Detalhes da execução",
            [
                DescriptionListItem::new("region", "Região", "Lisboa"),
                DescriptionListItem::new("policy", "Política", "Política de execução").content(
                    Link::new(
                        appearance,
                        "policy-link",
                        "Política de execução",
                        "app://policy",
                        move |href: &str, _: &ClickEvent, window: &mut Window, cx: &mut App| {
                            visit(&SharedString::from(href.to_owned()), window, cx);
                        },
                    ),
                ),
            ],
        )
        .gap(DescriptionListGap::Large);
        appearance.canvas().size_full().child(
            div()
                .id("field-layout")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .gap(appearance.spatial().layout_gap_sm())
                .child(fieldset)
                .child(
                    div()
                        .w(px(if self.narrow { 320. } else { 600. }))
                        .max_w_full()
                        .child(details),
                )
                .child(
                    div()
                        .flex()
                        .gap(appearance.spatial().gap_md())
                        .child(
                            appearance
                                .button("lock", "Bloquear preferências", ButtonStyle::Outline, None)
                                .on_click(cx.listener(|view, _, _, cx| {
                                    view.locked = !view.locked;
                                    cx.notify();
                                })),
                        )
                        .child(
                            appearance
                                .button("narrow", "Estreitar painel", ButtonStyle::Outline, None)
                                .on_click(cx.listener(|view, _, _, cx| {
                                    view.narrow = !view.narrow;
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
        [flag, surface, scheme, density] if flag == "--agent" && surface == "field-layout" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: field_layout --agent field-layout <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(680.), px(550.));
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
                cx.new(|_| Preferences::new(appearance.region(Some(density))))
            },
        )
        .expect("open field layout");
        Runner::new("field-layout", "field-layout")
            .allow_clicks(["save".into(), "lock".into(), "narrow".into(), "policy-link".into()])
            .with_details(move |_, _, cx| {
                let view = view.read(cx);
                serde_json::json!({
                    "density": density.key(), "saves": view.saves, "destination": view.destination.as_deref(),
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
        gpui::{
            self, Bounds, ElementId, HeadlessAppContext, Role, point, test::TestWindowExt as _,
        },
    };
    use std::sync::Arc;

    #[test]
    fn synced_fields_keep_their_feedback_and_container_layout() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(680.), px(550.)),
                    })),
                    show: false,
                    focus: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Preferences::new(appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let term = ElementId::from((ElementId::from("region"), "term"));
            let detail = ElementId::from((ElementId::from("region"), "detail"));
            let error = ElementId::from((ElementId::from("preferences"), "error"));
            let mut automation = Automation::new(window, "field-layout");
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        *view = Preferences::new(view.appearance.region(Some(density)));
                        cx.notify();
                    });
                    window.render_frame(cx);
                    let frame = automation.observe(window, cx).unwrap();
                    let group = frame
                        .controls
                        .iter()
                        .find(|control| control.id == "preferences")
                        .unwrap();
                    assert_eq!(group.role, Some(Role::Group));
                    assert_eq!(
                        group.description.as_deref(),
                        Some(format!("{HELP}\n{ERROR}").as_str())
                    );
                    assert_eq!(window.find(error.clone()).role(), Some(Role::Alert));
                    let gap = window.find("save").bounds().top()
                        - window.find("background").bounds().bottom();
                    assert!(gap >= view.read(cx).appearance.spatial().layout_gap_sm());
                    assert_eq!(window.find(term.clone()).role(), Some(Role::Term));
                    assert_eq!(window.find(detail.clone()).role(), Some(Role::Definition));
                    assert_eq!(
                        window.find(term.clone()).bounds().top(),
                        window.find(detail.clone()).bounds().top()
                    );
                    assert!(
                        window.find(detail.clone()).bounds().size.width
                            > window.find(term.clone()).bounds().size.width
                    );
                    window.click("narrow", cx);
                    window.render_frame(cx);
                    window.render_frame(cx);
                    assert!(
                        window.find(detail.clone()).bounds().top()
                            > window.find(term.clone()).bounds().top()
                    );
                    window.click("policy-link", cx);
                    assert_eq!(view.read(cx).destination.as_deref(), Some("app://policy"));
                    window.click("lock", cx);
                    window.render_frame(cx);
                    let frame = automation.observe(window, cx).unwrap();
                    for id in ["save", "background"] {
                        let control = frame
                            .controls
                            .iter()
                            .find(|control| control.id == id)
                            .unwrap();
                        assert_eq!(control.disabled, Some(true));
                        assert!(!control.can_click);
                    }
                    window.click("save", cx);
                    assert_eq!(view.read(cx).saves, 0);
                    window.click("lock", cx);
                    window.render_frame(cx);
                    window.click("save", cx);
                    assert_eq!(view.read(cx).saves, 1);
                    window.render_frame(cx);
                    assert!(window.try_find(error.clone()).is_none());
                }
            }
        })
        .unwrap();
    }
}
