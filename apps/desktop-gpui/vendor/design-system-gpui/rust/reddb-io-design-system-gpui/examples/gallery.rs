#![cfg_attr(windows, windows_subsystem = "windows")]

use reddb_design_system_gpui::gpui::component::input::InputState;
use reddb_design_system_gpui::gpui::{
    AppContext, Bounds, ClickEvent, Context, Entity, InteractiveElement, IntoElement,
    ParentElement, Render, Role, StatefulInteractiveElement, Styled, Subscription, TitlebarOptions,
    Window, WindowBounds, WindowOptions, application, div, px, size,
};
use reddb_design_system_gpui::{
    Appearance, ButtonStyle, Density, IconName, Scheme, Table, TableCell, TextRole,
};

const COMPONENTS: [(&str, &str); 6] = [
    ("Botão", "Appearance::button"),
    ("Campo de texto", "Appearance::field"),
    ("Diálogo", "Appearance::open_dialog"),
    ("Editor de código", "Appearance::code_editor"),
    ("Seletor segmentado", "Appearance::segments"),
    ("Tabela", "Table::render"),
];

struct Gallery {
    appearance: Appearance,
    table_density: Density,
    search: Entity<InputState>,
    _search_observer: Subscription,
}

impl Gallery {
    fn new(window: &mut Window, cx: &mut Context<Self>, appearance: Appearance) -> Self {
        let search = cx.new(|cx| InputState::new(window, cx).placeholder("Buscar componentes…"));
        let search_observer = cx.observe(&search, |_, _, cx| cx.notify());
        Self {
            table_density: appearance.density(),
            appearance,
            search,
            _search_observer: search_observer,
        }
    }

    fn show_example(&mut self, _: &ClickEvent, window: &mut Window, cx: &mut Context<Self>) {
        self.appearance
            .open_dialog(window, cx, "Exemplo de densidade regional", |a| {
                a.text(TextRole::Code)
                    .child("appearance.region(Some(Density::Compact))")
            });
    }
}

impl Render for Gallery {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let table_appearance = a.region(Some(self.table_density));
        let search = self.search.read(cx).value().trim().to_lowercase();
        let rows = COMPONENTS
            .into_iter()
            .filter(|(name, api)| {
                name.to_lowercase().contains(&search) || api.to_lowercase().contains(&search)
            })
            .map(|(name, api)| {
                vec![
                    TableCell::new(name, move |a| a.text(TextRole::Caption).child(name)),
                    TableCell::new(api, move |a| {
                        a.text(TextRole::Caption)
                            .font_family(a.mono_family())
                            .child(api)
                    }),
                ]
            })
            .collect();
        let title = div()
            .flex()
            .items_center()
            .justify_between()
            .child(a.brand_mark())
            .child(
                a.segments()
                    .id("gallery-scheme")
                    .role(Role::Group)
                    .aria_label("Tema")
                    .children(Scheme::ALL.map(|scheme| {
                        a.button(
                            scheme.key(),
                            scheme.label(),
                            ButtonStyle::Segment {
                                selected: a.scheme() == scheme,
                            },
                            None,
                        )
                        .on_click(cx.listener(move |view, _, _, cx| {
                            view.appearance.set_scheme(scheme, cx);
                            cx.notify();
                        }))
                    })),
            );
        let controls = div()
            .flex()
            .items_center()
            .justify_between()
            .gap(a.spacing().layout_gap())
            .child(div().w(px(230.)).child(a.field(
                "gallery-search",
                &self.search,
                "Buscar componentes",
            )))
            .child(
                a.segments()
                    .id("gallery-density")
                    .role(Role::Group)
                    .aria_label("Densidade da tabela")
                    .children(Density::ALL.map(|density| {
                        a.button(
                            density.key(),
                            density.label(),
                            ButtonStyle::Segment {
                                selected: table_appearance.density() == density,
                            },
                            None,
                        )
                        .on_click(cx.listener(move |view, _, _, cx| {
                            view.table_density = density;
                            cx.notify();
                        }))
                    })),
            );
        a.canvas()
            .size_full()
            .flex()
            .flex_col()
            .gap(a.spacing().layout_gap())
            .p(a.spacing().section_inset())
            .child(title)
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .child(a.text(TextRole::Title).child("Componentes GPUI"))
                    .child(
                        a.button(
                            "gallery-example",
                            "Ver exemplo",
                            ButtonStyle::Primary,
                            Some(IconName::Code.render(px(12.))),
                        )
                        .on_click(cx.listener(Self::show_example)),
                    ),
            )
            .child(
                a.panel()
                    .flex_1()
                    .min_h_0()
                    .gap(a.spacing().gap())
                    .p(a.spacing().layout_gap())
                    .child(controls)
                    .child(
                        Table::new("gallery-table", "Componentes", ["Componente", "API"], rows)
                            .expect("gallery rows contain the component and API columns")
                            .render(&table_appearance, "Nenhum componente encontrado."),
                    ),
            )
    }
}

fn main() {
    application()
        .with_assets(reddb_design_system_gpui::gpui::assets::Assets)
        .run(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            let bounds = Bounds::centered(None, size(px(820.), px(530.)), cx);
            reddb_design_system_gpui::gpui::open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(bounds)),
                    window_min_size: Some(size(px(630.), px(360.))),
                    titlebar: Some(TitlebarOptions {
                        title: Some("RedDB · Componentes GPUI".into()),
                        ..Default::default()
                    }),
                    ..Default::default()
                },
                cx,
                |window, cx| cx.new(|cx| Gallery::new(window, cx, appearance)),
            )
            .expect("open the RedDB component gallery");
            cx.on_window_closed(|cx, _| {
                if cx.windows().is_empty() {
                    cx.quit();
                }
            })
            .detach();
            cx.activate(true);
        });
}

#[cfg(test)]
mod tests {
    use super::*;
    use gpui_kit::component::{ActiveTheme, WindowExt};
    use gpui_kit::test::{TestQueryExt, TestWindowExt};
    use gpui_kit::{HeadlessAppContext, point};
    use reddb_design_system_gpui::gpui as gpui_kit;
    use std::sync::Arc;

    #[test]
    fn a_second_screen_can_use_the_same_theme_density_and_components() {
        let text_system = gpui_kit::platform::current_platform(true).text_system();
        let mut app =
            HeadlessAppContext::with_asset_source(text_system, Arc::new(gpui_kit::assets::Assets));
        let (handle, gallery) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            gpui_kit::open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(820.), px(530.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |window, cx| cx.new(|cx| Gallery::new(window, cx, appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            let controls = window.find("gallery-search").bounds();
            for scheme in Scheme::ALL {
                window.click(scheme.key(), cx);
                assert_eq!(gallery.read(cx).appearance.scheme(), scheme);
                assert_eq!(
                    cx.theme().background,
                    gallery.read(cx).appearance.palette().canvas.gpui()
                );
                for density in Density::ALL {
                    window.click(density.key(), cx);
                    let appearance = &gallery.read(cx).appearance;
                    let row_height = appearance.region(Some(density)).spacing().row();
                    assert_eq!(
                        window.find("column-headings").bounds().size.height,
                        row_height
                    );
                    assert_eq!(window.find("gallery-search").bounds(), controls);
                }
            }
            let search = gallery.read(cx).search.clone();
            search.update(cx, |search, cx| search.set_value("button", window, cx));
            window.render_frame(cx);
            assert_eq!(window.find_all_by_role(Role::Row).len(), 2);
            assert_eq!(window.find_by_label("Botão").role(), Some(Role::Cell));
            search.update(cx, |search, cx| search.set_value("inexistente", window, cx));
            window.render_frame(cx);
            assert_eq!(window.find_all_by_role(Role::Row).len(), 1);
            window.click("gallery-example", cx);
            assert!(window.has_active_dialog(cx));
            window.press("escape", cx);
            assert!(!window.has_active_dialog(cx));
        })
        .unwrap();
    }
}
