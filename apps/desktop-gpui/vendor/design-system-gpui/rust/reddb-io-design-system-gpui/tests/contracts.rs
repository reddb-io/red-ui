use gpui_kit::component::input::InputState;
use gpui_kit::component::{ActiveTheme, Disableable};
use gpui_kit::test::{TestQueryExt, TestWindowExt};
use gpui_kit::{
    AnyWindowHandle, AppContext, Bounds, Context, Entity, HeadlessAppContext, InteractiveElement,
    IntoElement, ParentElement, Render, Role, ScrollStrategy, SharedString,
    StatefulInteractiveElement, Styled, TestSupportExt, UniformListScrollHandle, Window,
    WindowBounds, WindowOptions, div, point, px, size,
};
use reddb_design_system_gpui::gpui as gpui_kit;
use reddb_design_system_gpui::{
    BrandAssets, DesignSystemBundle, DesignSystemError, ThemeDirection,
    app::{ApplicationWorkspace, SidebarPanel, SidebarRail, SidebarRailItem, Toolbar, ToolbarItem},
    base::{Appearance, ButtonStyle, Density, IconName, Scheme},
    data::{DataColumn, DataTable, Table, TableCell, TableError},
};
use std::{cell::Cell, rc::Rc, sync::Arc};

fn app() -> HeadlessAppContext {
    let text = gpui_kit::platform::current_platform(true).text_system();
    HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets))
}

const EXPORTED_TOKENS: &str = include_str!("../assets/tokens.json");

fn exported_brand() -> BrandAssets {
    BrandAssets::new(
        include_bytes!("../assets/SpaceGrotesk.ttf").as_slice(),
        include_bytes!("../assets/JetBrainsMono.ttf").as_slice(),
        include_bytes!("../assets/reddb-horizontal-color-h32.png").as_slice(),
        include_bytes!("../assets/reddb-horizontal-inverse-h32.png").as_slice(),
    )
}

#[test]
fn an_incompatible_or_inconsistent_export_is_rejected() {
    let incompatible = r#"{"schema_version":99}"#;
    assert!(matches!(
        DesignSystemBundle::from_json(incompatible, BrandAssets::bundled()),
        Err(DesignSystemError::UnsupportedSchema(99))
    ));
    let mut tokens: serde_json::Value = serde_json::from_str(EXPORTED_TOKENS).unwrap();
    tokens["gpui_theme"]["themes"][0]["colors"]["background"] = "#eeddaa".into();
    assert!(matches!(
        DesignSystemBundle::from_json(&tokens.to_string(), BrandAssets::bundled()),
        Err(DesignSystemError::InvalidContract(detail)) if detail.contains("light GPUI color background")
    ));
    tokens["spacing"]["compact"]["row"] = 0.into();
    assert!(matches!(
        DesignSystemBundle::from_json(&tokens.to_string(), BrandAssets::bundled()),
        Err(DesignSystemError::InvalidContract(detail)) if detail.contains("compact")
    ));
}

struct ConsumerWorkspace {
    table_density: Density,
    appearance: Appearance,
    workspace: ApplicationWorkspace,
    grid: DataTable,
}

impl Render for ConsumerWorkspace {
    fn render(&mut self, window: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let table_appearance = appearance.region(Some(self.table_density));
        appearance.canvas().size_full().child(
            self.workspace
                .frame(appearance)
                .toolbar(appearance.button("add", "Adicionar", ButtonStyle::Primary, None))
                .content(self.grid.render(
                    &table_appearance,
                    "Sem registros",
                    window,
                    |_, _, _| {},
                )),
        )
    }
}

#[test]
fn a_consumer_installs_an_export_and_composes_base_app_and_data() {
    assert!(DesignSystemBundle::from_json(EXPORTED_TOKENS, exported_brand()).is_ok());
    let mut document: serde_json::Value = serde_json::from_str(EXPORTED_TOKENS).unwrap();
    document["revision"] = "consumer-fixture".into();
    if let Some(alternate) = document.get_mut("alternate_theme") {
        alternate["revision"] = "consumer-fixture".into();
    }
    document["spatial_roles"]["compact"]["control_height_md"] = 30.into();
    document["spatial_roles"]["compact"]["table_row"] = 36.into();
    for (index, (scheme, color)) in [("light", "#fcfaee"), ("dark", "#111227")]
        .into_iter()
        .enumerate()
    {
        document["gpui_theme"]["themes"][index]["colors"]["background"] = color.into();
        document["palettes"][scheme]["canvas"] = color.into();
    }
    let colors = [0xfcfaeeff, 0x111227ff];

    let mut app = app();
    let (handle, view) = app.update(|cx| {
        let malformed = BrandAssets::new(Vec::new(), Vec::new(), vec![1], vec![2]);
        let bad_bundle = DesignSystemBundle::from_json(&document.to_string(), malformed).unwrap();
        assert!(matches!(
            Appearance::install(cx, Scheme::Light, bad_bundle),
            Err(DesignSystemError::InvalidBrand {
                asset: "light mark",
                ..
            })
        ));
        let bundle =
            DesignSystemBundle::from_json(&document.to_string(), exported_brand()).unwrap();
        assert_eq!(bundle.source().revision, "consumer-fixture");
        let appearance = Appearance::install(cx, Scheme::Light, bundle).unwrap();
        assert!(matches!(
            Appearance::install(cx, Scheme::Dark, DesignSystemBundle::bundled()),
            Err(DesignSystemError::AlreadyInstalled)
        ));
        gpui_kit::open_window(options(), cx, |_, cx| {
            cx.new(|cx| ConsumerWorkspace {
                table_density: Density::Compact,
                appearance,
                workspace: ApplicationWorkspace::new("consumer-workspace", "Catálogo", "Itens", cx),
                grid: DataTable::new(
                    "resources",
                    "Recursos",
                    vec![DataColumn::new("Nome")],
                    vec![vec!["Catálogo RedDB".into()]],
                    cx,
                )
                .unwrap(),
            })
        })
        .unwrap()
    });
    app.update_window(handle, |_, window, cx| {
        for (scheme, color) in Scheme::ALL.into_iter().zip(colors) {
            view.update(cx, |view, cx| {
                assert_eq!(view.appearance.source().revision, "consumer-fixture");
                view.appearance.set_scheme(scheme, cx);
                cx.notify();
            });
            window.render_frame(cx);
            let fill = gpui_kit::rgba(color).into();
            assert_eq!(cx.theme().background, fill);
            assert!(window.painted_quads().iter().any(|quad| {
                quad.background.as_solid() == Some(fill)
                    && quad.bounds.size.width.as_f32() >= 500.
                    && quad.bounds.size.height.as_f32() >= 300.
            }));
            // Application opens at Compact, read from the export.
            assert_eq!(window.find("add").bounds().size.height, px(30.));
            // An export's own density role reaches its region and the rows of its tables.
            assert_eq!(
                view.read(cx)
                    .appearance
                    .region(Some(Density::Compact))
                    .spatial()
                    .control_height_md(),
                px(30.)
            );
            for (density, height) in [(Density::Tiny, 28.), (Density::Compact, 36.)] {
                view.update(cx, |view, cx| {
                    view.table_density = density;
                    cx.notify();
                });
                window.render_frame(cx);
                let rows = window.find_all_by_role(Role::Row);
                assert_eq!(rows.len(), 2);
                assert!(
                    rows.iter()
                        .all(|row| row.bounds().size.height == px(height))
                );
            }
            assert_eq!(
                window.find_by_label("Catálogo RedDB").role(),
                Some(Role::Cell)
            );
        }
    })
    .unwrap();
}

struct CommandSurface {
    appearance: Appearance,
    workspace: ApplicationWorkspace,
    rail: SidebarRail,
    toolbar: Toolbar,
    destination: usize,
    command: Option<usize>,
}

impl Render for CommandSurface {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let select = cx.listener(|view, id: &usize, _, cx| {
            view.destination = *id;
            cx.notify();
        });
        let rail = self.rail.render(
            a,
            vec![
                SidebarRailItem::new(0, "Temporários", IconName::Code.render(px(14.)))
                    .badge(125, "125 notificações"),
                SidebarRailItem::new(1, "Unavailable", IconName::Code.render(px(14.)))
                    .disabled(true),
                SidebarRailItem::new(
                    2,
                    "Consultas salvas recentemente",
                    IconName::Database.render(px(14.)),
                ),
            ],
            Some(self.destination),
            move |id, window, cx| select(&id, window, cx),
            cx,
        );
        let actions = ["Run", "Unavailable", "Describe"]
            .into_iter()
            .enumerate()
            .map(|(index, label)| {
                let button = a
                    .button(("action", index), label, ButtonStyle::Outline, None)
                    .on_click(cx.listener(move |view, _, _, cx| {
                        view.command = Some(index);
                        cx.notify();
                    }));
                ToolbarItem::new(index, button).disabled(index == 1)
            })
            .collect();
        let panel = SidebarPanel::new("panel", "Details", div().child("Resources")).render(a);
        let toolbar = self.toolbar.render(a, actions, cx);
        a.canvas().size_full().child(
            self.workspace
                .frame(a)
                .rail(rail)
                .navigation("Resources", px(120.), panel)
                .toolbar(toolbar)
                .content(
                    div()
                        .id("custom-tool")
                        .test_support()
                        .role(Role::Group)
                        .aria_label("Tools"),
                ),
        )
    }
}

#[test]
fn density_starts_with_the_direction_until_a_region_declares_one() {
    let mut app = app();
    app.update(|cx| {
        let page = Appearance::initialize(cx, Scheme::Light);
        assert_eq!(page.density(), Density::Compact);
        assert_eq!(page.region(None).density(), Density::Compact);
        let pinned = page.region(Some(Density::Comfortable));
        assert_eq!(pinned.region(None).density(), Density::Comfortable);
        assert_eq!(ThemeDirection::Marketing.default_density(), Density::Comfortable);
        // A delivery with both directions follows the switch, except where pinned.
        if page.set_theme(ThemeDirection::Marketing, cx).is_ok() {
            let dense = page.region(Some(Density::Tiny));
            assert_eq!(page.density(), Density::Comfortable);
            assert_eq!(dense.density(), Density::Tiny);
            page.set_theme(ThemeDirection::Application, cx).unwrap();
            assert_eq!(page.density(), Density::Compact);
        }
    });
}

#[test]
fn rail_and_toolbar_navigate_between_enabled_controls_with_one_tab_stop_each() {
    let mut app = app();
    let (handle, view) = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Light);
        gpui_kit::open_window(options(), cx, |_, cx| {
            cx.new(|cx| CommandSurface {
                workspace: ApplicationWorkspace::new("tools-workspace", "Tools", "Documents", cx)
                    .embedded(),
                appearance,
                rail: SidebarRail::new("rail", "Workspace", px(92.)).show_labels(true),
                toolbar: Toolbar::new("toolbar", "Commands"),
                destination: 0,
                command: None,
            })
        })
        .unwrap()
    });
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        for id in [
            "tools-workspace",
            "workspace-navigation",
            "workspace-content",
            "custom-tool",
        ] {
            assert_eq!(window.find(id).role(), Some(Role::Group));
        }
        assert!(window.find_all_by_role(Role::TabList).is_empty());
        assert_eq!(
            window.find("workspace-navigation").bounds().size.width,
            px(120.)
        );
        let active = window.find(("rail-destination", 0_usize));
        let longer = window.find(("rail-destination", 2_usize));
        assert_eq!(active.label(), Some("Temporários, 99+ (125 notificações)"));
        assert_eq!(longer.label(), Some("Consultas salvas recentemente"));
        assert_eq!(active.bounds().size, longer.bounds().size);
        let tile = active.bounds();
        let badge = window.find(("rail-badge", 0_usize)).bounds();
        let top = badge.top() - tile.top();
        let right = tile.right() - badge.right();
        assert!(tile.size.height <= tile.size.width && tile.size.height > px(0.));
        assert!(top >= px(0.) && (top - right).abs() <= px(1.));
        let next = window.find(("rail-destination", 1_usize)).bounds();
        let tokens: serde_json::Value = serde_json::from_str(EXPORTED_TOKENS).unwrap();
        let gap = px(tokens["trail_gaps"]["compact"].as_f64().unwrap() as f32);
        assert!((next.top() - tile.bottom() - gap).abs() <= px(1.));
        window.press("tab", cx);
        assert_eq!(
            window.find(("rail-destination", 0_usize)).focused(),
            Some(true),
            "Tab should enter the rail"
        );
        window.press("down", cx);
        assert_eq!(
            window.find(("rail-destination", 2_usize)).focused(),
            Some(true),
            "Down should skip the disabled destination"
        );
        window.press("enter", cx);
        assert_eq!(view.read(cx).destination, 2);
        window.press("tab", cx);
        window.press("right", cx);
        window.press("space", cx);
        assert_eq!(view.read(cx).command, Some(2));

        gpui_kit::base::LayoutDirection::Rtl.set_global(cx);
        window.render_frame(cx);
        let tile = window.find(("rail-destination", 0_usize)).bounds();
        let badge = window.find(("rail-badge", 0_usize)).bounds();
        assert!((badge.left() - tile.left() - (badge.top() - tile.top())).abs() <= px(1.));
    })
    .unwrap();
}

fn options() -> WindowOptions {
    WindowOptions {
        window_bounds: Some(WindowBounds::Windowed(Bounds {
            origin: point(px(0.), px(0.)),
            size: size(px(540.), px(320.)),
        })),
        focus: false,
        show: false,
        ..Default::default()
    }
}

struct Controls {
    appearance: Appearance,
    field: Entity<InputState>,
    clicks: usize,
}

impl Controls {
    fn open(
        app: &mut HeadlessAppContext,
        appearance: Appearance,
    ) -> (AnyWindowHandle, Entity<Self>) {
        app.update(|cx| {
            gpui_kit::open_window(options(), cx, |window, cx| {
                cx.new(|cx| Self {
                    appearance,
                    field: cx.new(|cx| InputState::new(window, cx)),
                    clicks: 0,
                })
            })
            .unwrap()
        })
    }
}

impl Render for Controls {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        a.canvas()
            .size_full()
            .p(px(16.))
            .flex()
            .flex_col()
            .items_start()
            .gap(px(8.))
            .child(
                a.button(
                    "run",
                    "Run",
                    ButtonStyle::Primary,
                    Some(IconName::Play.render(px(12.))),
                )
                .on_click(cx.listener(|view, _, _, cx| {
                    view.clicks += 1;
                    cx.notify();
                })),
            )
            .child(
                a.button("disabled", "Disabled", ButtonStyle::Outline, None)
                    .disabled(true)
                    .on_click(cx.listener(|view, _, _, cx| {
                        view.clicks += 100;
                        cx.notify();
                    })),
            )
            .child(a.field("query", &self.field, "Query"))
    }
}

#[test]
fn controls_follow_local_density_and_share_scheme_across_windows() {
    let mut app = app();
    let appearance = app.update(|cx| {
        let first = Appearance::initialize(cx, Scheme::Dark);
        let second = Appearance::initialize(cx, Scheme::Light);
        assert_eq!(second.scheme(), Scheme::Dark);
        assert_eq!(cx.theme().background, first.palette().canvas.gpui());
        first
    });
    let (main, main_view) = Controls::open(&mut app, appearance.clone());
    let (other, other_view) = Controls::open(&mut app, appearance.region(Some(Density::Spacious)));
    app.update_window(main, |_, window, cx| {
        appearance.set_scheme(Scheme::Light, cx);
        let tokens: serde_json::Value = serde_json::from_str(EXPORTED_TOKENS).unwrap();
        for scheme in Scheme::ALL {
            appearance.set_scheme(scheme, cx);
            for (density, height) in [
                (Density::Tiny, 24.),
                (Density::Compact, 28.),
                (Density::Comfortable, 32.),
                (Density::Spacious, 40.),
            ] {
                main_view.update(cx, |view, cx| {
                    view.appearance = appearance.region(Some(density));
                    cx.notify();
                });
                window.render_frame(cx);
                let button = window.find("run");
                assert_eq!(button.label(), Some("Run"));
                assert_eq!(button.bounds().size.height, px(height));
                let icon = window.within("run").find("workspace-button-icon").bounds();
                let inset = tokens["control_insets"][density.key()].as_f64().unwrap() as f32;
                assert_eq!(icon.left() - button.bounds().left(), px(inset + 1.));
                assert_eq!(window.find("query").bounds().size.height, px(height));
            }
        }
        window.click("run", cx);
        window.press("tab", cx);
        window.render_frame(cx);
        window.press("enter", cx);
        window.press("space", cx);
        window.click("disabled", cx);
        assert_eq!(main_view.read(cx).clicks, 3);
    })
    .unwrap();
    app.update_window(other, |_, window, cx| {
        window.render_frame(cx);
        let appearance = &other_view.read(cx).appearance;
        assert_eq!(appearance.scheme(), Scheme::Dark);
        assert_eq!(appearance.density(), Density::Spacious);
        assert_eq!(window.find("query").bounds().size.height, px(40.));
        assert_eq!(cx.theme().background, appearance.palette().canvas.gpui());
        assert!(window.painted_quads().iter().any(|quad| {
            quad.bounds.size.width.as_f32() >= 500.
                && quad.bounds.size.height.as_f32() >= 250.
                && quad.background.as_solid() == Some(appearance.palette().canvas.gpui())
        }));
    })
    .unwrap();
}

#[test]
fn malformed_table_data_returns_an_error() {
    assert!(matches!(
        Table::new("test", "Test", [] as [&str; 0], vec![]),
        Err(TableError::NoColumns)
    ));
    assert!(matches!(
        Table::new(
            "test",
            "Test",
            ["A", "B"],
            vec![vec![TableCell::new("Cell", |_| div().child("Cell"))]],
        ),
        Err(TableError::ColumnCount {
            row: 1,
            expected: 2,
            actual: 1
        })
    ));
}

struct TableView {
    appearance: Appearance,
    table: Table,
}

impl Render for TableView {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        self.appearance
            .canvas()
            .size_full()
            .flex()
            .flex_col()
            .child(self.table.render(&self.appearance, "No rows"))
    }
}

#[test]
fn a_large_table_only_renders_rows_near_its_viewport() {
    const ROWS: usize = 20_000;
    let painted_cells = Rc::new(Cell::new(0));
    let rows = (0..ROWS)
        .map(|index| {
            let text = SharedString::from(format!("row {index}"));
            let calls = painted_cells.clone();
            vec![TableCell::new(text.clone(), move |_| {
                calls.set(calls.get() + 1);
                div().child(text.clone())
            })]
        })
        .collect();
    let scroll = UniformListScrollHandle::new();
    let table = Table::new("large-table", "Large table", ["#"], rows)
        .unwrap()
        .track_scroll(&scroll);
    let mut app = app();
    let (handle, _) = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Light);
        gpui_kit::open_window(options(), cx, |_, cx| {
            cx.new(|_| TableView { appearance, table })
        })
        .unwrap()
    });
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let header = window.find("column-headings").bounds();
        assert_eq!(window.find_by_label("row 0").role(), Some(Role::Cell));
        assert!(window.find_all_by_role(Role::Row).len() < 30);
        let initial_count = painted_cells.get();
        assert!(initial_count < 40);
        painted_cells.set(0);
        scroll.scroll_to_item_strict(18_000, ScrollStrategy::Top);
        window.render_frame(cx);
        assert_eq!(window.find_by_label("row 18000").role(), Some(Role::Cell));
        assert_eq!(window.find("column-headings").bounds(), header);
        assert!(
            painted_cells.get() < 40,
            "{} cells created for a frame",
            painted_cells.get()
        );
        println!(
            "{ROWS} rows | {initial_count} cell views initially | {} after scrolling",
            painted_cells.get()
        );
    })
    .unwrap();
}

struct PagedGrid {
    appearance: Appearance,
    grid: DataTable,
    edit: Option<reddb_design_system_gpui::data::DataTableEdit>,
}

impl Render for PagedGrid {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let entity = cx.entity().downgrade();
        self.appearance.canvas().size_full().child(self.grid.render(
            &self.appearance,
            "Empty",
            window,
            move |event, _, cx| {
                let _ = entity.update(cx, |view, cx| {
                    view.edit = view.grid.handle_event_with_edit(event, &view.appearance);
                    cx.notify();
                });
            },
        ))
    }
}

#[test]
fn paged_grid_paints_stripes_hover_and_active_cell_and_maps_server_queries() {
    let mut app = app();
    let (handle, view) = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Light);
        gpui_kit::open_window(options(), cx, |_, cx| {
            cx.new(|cx| PagedGrid {
                appearance,
                grid: DataTable::new(
                    "customers",
                    "Customers",
                    vec![
                        DataColumn::new("Cliente")
                            .sort_field("customer_name")
                            .filter_field("customer_search")
                            .editable(true),
                    ],
                    ["Zoe", "Ana", "Bo", "Li"]
                        .map(|name| vec![name.into()])
                        .into(),
                    cx,
                )
                .unwrap()
                .striped(true)
                .with_page_size(3),
                edit: None,
            })
        })
        .unwrap()
    });
    app.update_window(handle, |_, window, cx| {
        for scheme in Scheme::ALL {
            view.update(cx, |view, cx| {
                view.appearance.set_scheme(scheme, cx);
                cx.notify();
            });
            window.render_frame(cx);
            window.hover("column-headings", cx);
            window.render_frame(cx);
            let band = window
                .find(("result", 1usize))
                .bounds()
                .scale(window.scale_factor());
            let fill = |window: &Window| {
                window
                    .painted_quads()
                    .iter()
                    .find(|quad| quad.bounds == band && quad.background.as_solid().is_some())
                    .and_then(|quad| quad.background.as_solid())
                    .unwrap()
            };
            let stripe = fill(window);
            window.hover(("result", 1usize), cx);
            window.render_frame(cx);
            let hovered = fill(window);
            assert_ne!(hovered, stripe);
            view.update(cx, |view, cx| {
                view.grid.set_selected_row(Some(1));
                cx.notify();
            });
            window.render_frame(cx);
            let selected = view.read(cx).appearance.palette().selected.gpui();
            assert_eq!(fill(window), selected);
            window.hover("column-headings", cx);
            window.render_frame(cx);
            assert_eq!(fill(window), selected);
            view.update(cx, |view, cx| {
                view.grid.set_selected_row(None);
                cx.notify();
            });
            window
                .within(("result", 1usize))
                .click(("cell", 0usize), cx);
            window.render_frame(cx);
            assert_eq!(view.read(cx).grid.active_cell(), Some((1, 0)));
            let focus = view
                .read(cx)
                .appearance
                .workspace_colors()
                .focus
                .gpui()
                .opacity(0.15);
            assert!(
                window
                    .painted_quads()
                    .iter()
                    .any(|quad| quad.background.as_solid() == Some(focus))
            );
            window.press("enter", cx);
            assert_eq!(view.read(cx).edit.as_ref().unwrap().row, 1);
        }
        view.update(cx, |view, cx| {
            view.grid.set_page(2);
            cx.notify();
        });
        window.render_frame(cx);
        assert_eq!(window.find_by_label("Li").role(), Some(Role::Cell));
        window.within("column-headings").click(("cell", 0usize), cx);
        assert_eq!(view.read(cx).grid.query().unwrap().page, 1);
        assert_eq!(view.read(cx).grid.visible_rows(), &[1, 2, 3]);
        view.update(cx, |view, cx| {
            let mut grid = DataTable::new(
                "remote",
                "Remote",
                vec![
                    DataColumn::new("Cliente")
                        .sort_field("customer_name")
                        .filter_field("customer_search"),
                ],
                vec![vec!["Zoe".into()]],
                cx,
            )
            .unwrap()
            .with_server_pagination(3, 10);
            grid.set_page(3);
            let previous = grid.query().unwrap();
            grid.set_filter(0, "Ana");
            let current = grid.query().unwrap();
            assert_eq!(current.page, 1);
            assert_eq!(
                current.filters,
                vec![("customer_search".into(), "Ana".into())]
            );
            assert!(!grid.apply_server_page(&previous, vec![], 10).unwrap());
            assert!(
                grid.apply_server_page(&current, vec![vec!["Zoe".into()], vec!["Ana".into()]], 10)
                    .unwrap()
            );
            assert_eq!(grid.visible_rows(), &[0, 1]);
            view.grid = grid;
            cx.notify();
        });
        window.render_frame(cx);
        window.within("column-headings").click(("cell", 0usize), cx);
        assert_eq!(
            view.read(cx).grid.query().unwrap().sort.unwrap().0.as_str(),
            "customer_name"
        );
    })
    .unwrap();
}

#[test]
fn field_lists_display_order_and_initial_sort_use_stable_keys() {
    use reddb_design_system_gpui::data::SortDirection;
    let mut app = app();
    app.update(|cx| {
        let mut grid = DataTable::new(
            "nodes",
            "Nodes",
            vec![
                DataColumn::new("ID").key("id"),
                DataColumn::new("Nome").key("name").sort_field("node_name"),
                DataColumn::new("Região").key("region"),
            ],
            vec![
                vec!["1".into(), "Ana".into(), "EU".into()],
                vec!["2".into(), "Zoe".into(), "BR".into()],
            ],
            cx,
        )
        .unwrap()
        .with_page_size(2)
        .with_sortable_fields(&["name"])
        .with_filterable_fields(&["region"])
        .with_column_order(&["region", "unknown", "region", "name"])
        .with_initial_sort("name", SortDirection::Descending);
        assert_eq!(grid.visible_columns(), &[2, 1, 0]);
        assert_eq!(grid.visible_rows(), &[1, 0]);
        assert_eq!(
            grid.query().unwrap().sort,
            Some(("node_name".into(), SortDirection::Descending))
        );
        assert!(grid.set_column_visible(1, false));
        assert!(grid.set_column_visible(1, true));
        assert_eq!(grid.visible_columns(), &[2, 1, 0]);
        grid.set_filter(0, "ignored");
        assert_eq!(grid.visible_rows(), &[1, 0]);
        grid.set_filter(2, "br");
        assert_eq!(grid.visible_rows(), &[1]);
        assert_eq!(
            grid.query().unwrap().filters,
            vec![("region".into(), "br".into())]
        );
    });
}

#[test]
fn usage_meter_and_toggle_group_respect_label_hidden_and_control_size() {
    use reddb_design_system_gpui::{
        app::UsageMeter,
        base::{Button, ControlSize, ToggleButton, ToggleGroup, ToggleOption},
    };

    struct ConsistencySurface {
        appearance: Appearance,
    }

    impl Render for ConsistencySurface {
        fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
            let sm = self.appearance.with_control_size(ControlSize::Sm);
            let md = &self.appearance;
            div()
                .size_full()
                .flex()
                .flex_col()
                .gap(px(8.))
                .child(
                    UsageMeter::new(md, "ctx-usage", "Contexto", 64., 128.).summary("64k / 128k"),
                )
                .child(
                    div()
                        .id("sm-bar")
                        .test_support()
                        .flex()
                        .flex_row()
                        .items_center()
                        .gap(px(8.))
                        .child(Button::new(&sm, "sm-btn", "Aplicar"))
                        .child(ToggleButton::new(&sm, "sm-toggle", "Pin", true))
                        .child(
                            div().id("hidden-group-wrap").test_support().child(
                                ToggleGroup::new(
                                    &sm,
                                    "sm-group-hidden",
                                    "Modo",
                                    [
                                        ToggleOption::new("code", "Code"),
                                        ToggleOption::new("diff", "Diff"),
                                    ],
                                )
                                .value("code")
                                .label_hidden(true),
                            ),
                        )
                        .child(
                            div().id("visible-group-wrap").test_support().child(
                                ToggleGroup::new(
                                    &sm,
                                    "sm-group-visible",
                                    "Visualização",
                                    [
                                        ToggleOption::new("list", "Lista"),
                                        ToggleOption::new("grid", "Grade"),
                                    ],
                                )
                                .value("list"),
                            ),
                        ),
                )
        }
    }

    let mut app = app();
    let (handle, view) = app.update(|cx| {
        let appearance =
            Appearance::install(cx, Scheme::Light, DesignSystemBundle::bundled()).unwrap();
        gpui_kit::open_window(options(), cx, |_, cx| {
            cx.new(|_| ConsistencySurface { appearance })
        })
        .unwrap()
    });

    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let appearance = &view.read(cx).appearance;
        let sm = appearance.with_control_size(ControlSize::Sm);
        let sm_h = sm.control_height(None);
        let md_h = appearance.control_height(None);
        assert!(
            sm_h < md_h,
            "expected Sm control height ({sm_h:?}) < Md ({md_h:?})"
        );

        // (1) UsageMeter delegates track-only Meter: height == spacing.gap(),
        // preserving Role::Meter and accessible label/value with zero duplicated header.
        let meter = window.find("ctx-usage");
        assert_eq!(meter.role(), Some(Role::Meter));
        assert_eq!(meter.label(), Some("Contexto"));
        assert_eq!(meter.bounds().size.height, appearance.spatial().gap_md());

        // (2) ToggleGroup::label_hidden(true) omits the visible legend wrapper while keeping
        // the accessible group name, so its total height matches the control bar height.
        let hidden_wrap = window.find("hidden-group-wrap");
        let visible_wrap = window.find("visible-group-wrap");
        assert_eq!(hidden_wrap.bounds().size.height, sm_h);
        assert!(
            visible_wrap.bounds().size.height > sm_h,
            "expected ToggleGroup with visible legend to be taller than bar height"
        );

        // (3) Button, ToggleButton, and ToggleGroup all share identical Sm height on the same bar
        // (group segments sit inside the 1px top/bottom border, so segment height == sm_h - 2px).
        assert_eq!(window.find("sm-btn").bounds().size.height, sm_h);
        assert_eq!(window.find("sm-toggle").bounds().size.height, sm_h);
        assert_eq!(
            window
                .find((gpui_kit::ElementId::from("sm-group-hidden"), "code"))
                .bounds()
                .size
                .height,
            sm_h - px(2.)
        );
        assert_eq!(
            window
                .find((gpui_kit::ElementId::from("sm-group-visible"), "list"))
                .bounds()
                .size
                .height,
            sm_h - px(2.)
        );
    })
    .unwrap();
}

#[test]
fn empty_facets_show_everything_and_groups_combine_without_losing_other_filters() {
    let mut app = app();
    app.update(|cx| {
        let mut grid = DataTable::new(
            "hosts",
            "Hosts",
            vec![DataColumn::new("Region"), DataColumn::new("Environment")],
            vec![
                vec!["West".into(), "Prod".into()],
                vec!["East".into(), "Prod".into()],
                vec!["East".into(), "Test".into()],
            ],
            cx,
        )
        .unwrap();
        assert_eq!(grid.visible_rows(), &[0, 1, 2]);
        grid.set_facet_filter(0, vec!["East".into()]);
        assert_eq!(grid.visible_rows(), &[1, 2]);
        grid.set_facet_filter(1, vec!["Prod".into()]);
        assert_eq!(grid.visible_rows(), &[1]);
        grid.set_facet_filter(0, vec!["East".into(), "West".into()]);
        assert_eq!(grid.visible_rows(), &[0, 1]);
        grid.set_facet_filter(0, vec![]);
        assert_eq!(grid.visible_rows(), &[0, 1]);
        grid.clear_facets();
        assert_eq!(grid.visible_rows(), &[0, 1, 2]);
    });
}
