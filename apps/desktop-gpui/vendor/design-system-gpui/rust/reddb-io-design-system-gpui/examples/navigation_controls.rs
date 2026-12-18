use reddb_design_system_gpui::{
    automation::Runner,
    base::{Accordion, AccordionItem, Appearance, Density, Pagination, Scheme, TabItem, Tabs},
    gpui::{
        AppContext as _, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, SharedString, Styled as _, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Navigation {
    appearance: Appearance,
    tab: SharedString,
    sections: Vec<SharedString>,
    multiple: bool,
    page: usize,
}

impl Navigation {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            tab: "summary".into(),
            sections: Vec::new(),
            multiple: false,
            page: 1,
        }
    }
}

impl Render for Navigation {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        self.appearance.canvas().size_full().child(
            div()
                .id("navigation")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .gap(self.appearance.spatial().layout_gap_sm())
                .child(
                    Tabs::new(
                        &self.appearance,
                        "sections",
                        "Relatório",
                        [
                            TabItem::new("summary", "Resumo", "Resumo do relatório"),
                            TabItem::new("audit", "Auditoria", "Histórico da auditoria")
                                .disabled(true),
                            TabItem::new("reports", "Relatórios", "Relatórios disponíveis"),
                        ],
                    )
                    .value(self.tab.clone())
                    .on_change(cx.listener(
                        |view, next: &SharedString, _, cx| {
                            view.tab = next.clone();
                            cx.notify();
                        },
                    )),
                )
                .child(
                    Accordion::new(
                        &self.appearance,
                        "preferences",
                        "Preferências",
                        [
                            AccordionItem::new("profile", "Perfil", "Preferências do perfil"),
                            AccordionItem::new("billing", "Cobrança", "Dados de cobrança")
                                .disabled(true),
                            AccordionItem::new(
                                "security",
                                "Segurança",
                                "Preferências de segurança",
                            ),
                        ],
                    )
                    .open(self.sections.clone())
                    .multiple(self.multiple)
                    .on_change(cx.listener(
                        |view, next: &[SharedString], _, cx| {
                            view.sections = next.to_vec();
                            cx.notify();
                        },
                    )),
                )
                .child(
                    Pagination::new(
                        &self.appearance,
                        "results",
                        "Páginas dos resultados",
                        self.page,
                        12,
                    )
                    .step_labels("Anterior", "Próxima")
                    .page_name(|page| format!("Página {page}").into())
                    .status(format!("Página {} de 12", self.page))
                    .on_change({
                        let view = cx.entity();
                        move |page, _, cx| {
                            view.update(cx, |view, cx| {
                                view.page = page;
                                cx.notify();
                            });
                        }
                    }),
                ),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "navigation" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: navigation_controls --agent navigation <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(760.), px(590.));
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
                cx.new(|_| Navigation::new(appearance.region(Some(density))))
            },
        )
        .expect("open navigation controls");
        Runner::new("navigation", "navigation")
            .allow_clicks(
                [
                    ("sections", "summary"),
                    ("sections", "reports"),
                    ("sections", "audit"),
                    ("preferences", "profile"),
                    ("preferences", "security"),
                    ("preferences", "billing"),
                    ("results", "next"),
                    ("results", "previous"),
                    ("results", "page-12"),
                ]
                .map(|(group, item)| (ElementId::from(group), item).into()),
            )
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
            self, Bounds, HeadlessAppContext, Role, point,
            test::{TestQueryExt as _, TestWindowExt as _},
        },
    };
    use std::sync::Arc;

    #[test]
    fn synced_navigation_paints_and_responds_in_each_scheme_and_density() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(760.), px(590.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|_| Navigation::new(appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let tab = |name| ElementId::from((ElementId::from("sections"), name));
            let preference = |name| ElementId::from((ElementId::from("preferences"), name));
            let page = |name| ElementId::from((ElementId::from("results"), name));
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        *view = Navigation::new(view.appearance.region(Some(density)));
                        cx.notify();
                    });
                    let appearance = &view.read(cx).appearance;
                    let row = appearance.spatial().control_height_md();
                    let selected_fill = appearance.palette().selected.gpui();
                    let ink = appearance.palette().ink.gpui();
                    let mut agent = Automation::new(window, "navigation").allow_clicks([
                        tab("reports"),
                        tab("audit"),
                        page("next"),
                    ]);
                    let snapshot = agent.observe(window, cx).unwrap();
                    let reports = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "sections-reports")
                        .unwrap();
                    assert_eq!(reports.role, Some(Role::Tab));
                    assert_eq!(reports.label.as_deref(), Some("Relatórios"));
                    assert_eq!(reports.height, row.as_f32());
                    let disabled = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "sections-audit")
                        .unwrap();
                    assert_eq!(disabled.disabled, Some(true));
                    assert_eq!(
                        agent.act(Action::Click(disabled.target), window, cx),
                        Err(Error::NotActionable)
                    );
                    assert_eq!(window.find(preference("billing")).disabled(), Some(true));
                    assert_eq!(window.find(page("previous")).disabled(), Some(true));
                    assert_eq!(window.find(page("page-1")).selected(), Some(true));
                    assert_eq!(window.find(page("page-1")).bounds().size.height, row);
                    assert_eq!(
                        window.find(preference("security")).bounds().size.height,
                        row
                    );
                    let quads = window.painted_quads();
                    assert!(
                        quads
                            .iter()
                            .any(|quad| quad.background.as_solid() == Some(selected_fill))
                    );
                    assert!(
                        quads
                            .iter()
                            .filter(|quad| {
                                quad.background.as_solid() == Some(ink)
                                    && (quad.bounds.size.height.as_f32() / window.scale_factor()
                                        - 2.)
                                        .abs()
                                        < 0.5
                            })
                            .count()
                            >= 2
                    );
                    agent
                        .act(Action::Click(reports.target), window, cx)
                        .unwrap();
                    assert_eq!(window.find(tab("reports")).selected(), Some(true));
                    assert_eq!(
                        window.find_all_by_role(Role::TabPanel)[0].label(),
                        Some("Relatórios")
                    );
                    window.press("left", cx);
                    assert_eq!(window.find(tab("summary")).focused(), Some(true));
                    assert_eq!(window.find(tab("reports")).selected(), Some(true));
                    window.press("enter", cx);
                    assert_eq!(window.find(tab("summary")).selected(), Some(true));

                    window.click(preference("profile"), cx);
                    assert_eq!(window.find(preference("profile")).expanded(), Some(true));
                    window.press("down", cx);
                    assert_eq!(window.find(preference("security")).focused(), Some(true));
                    window.press("enter", cx);
                    assert_eq!(window.find(preference("profile")).expanded(), Some(false));
                    assert_eq!(window.find(preference("security")).expanded(), Some(true));
                    view.update(cx, |view, cx| {
                        view.multiple = true;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    window.click(preference("profile"), cx);
                    assert_eq!(window.find(preference("profile")).expanded(), Some(true));
                    assert_eq!(window.find(preference("security")).expanded(), Some(true));

                    let snapshot = agent.observe(window, cx).unwrap();
                    let next = snapshot
                        .controls
                        .iter()
                        .find(|item| item.label.as_deref() == Some("Próxima"))
                        .unwrap();
                    agent.act(Action::Click(next.target), window, cx).unwrap();
                    assert_eq!(window.find(page("page-2")).selected(), Some(true));
                    window.click(page("page-12"), cx);
                    assert_eq!(window.find(page("page-12")).selected(), Some(true));
                    assert_eq!(window.find(page("next")).disabled(), Some(true));
                    assert_eq!(
                        window.find_by_label("Página 12 de 12").role(),
                        Some(Role::Status)
                    );
                }
            }
        })
        .unwrap();
    }
}
