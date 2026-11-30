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
    BrandAssets, DesignSystemBundle, DesignSystemError,
    app::{ApplicationWorkspace, SidebarPanel, SidebarRail, SidebarRailItem, Toolbar, ToolbarItem},
    base::{Appearance, ButtonStyle, Density, IconName, Scheme},
    data::{DataColumn, DataTable, Table, TableCell, TableError},
};
use std::{cell::Cell, rc::Rc, sync::Arc};

fn app() -> HeadlessAppContext {
    let text = gpui_kit::platform::current_platform(true).text_system();
    HeadlessAppContext::with_asset_source(text, Arc::new(gpui_kit::assets::Assets))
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
    appearance: Appearance,
    workspace: ApplicationWorkspace,
    grid: DataTable,
}

impl Render for ConsumerWorkspace {
    fn render(&mut self, window: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        let table_appearance = appearance.region(Some(Density::Compact));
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
    document["spacing"]["compact"]["row"] = 30.into();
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
            assert_eq!(window.find("add").bounds().size.height, px(32.));
            let rows = window.find_all_by_role(Role::Row);
            assert_eq!(rows.len(), 2);
            assert!(rows.iter().all(|row| row.bounds().size.height == px(30.)));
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
                SidebarRailItem::new(0, "Query", IconName::Code.render(px(14.))),
                SidebarRailItem::new(1, "Unavailable", IconName::Code.render(px(14.)))
                    .disabled(true),
                SidebarRailItem::new(2, "Results", IconName::Database.render(px(14.))),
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
fn rail_and_toolbar_navigate_between_enabled_controls_with_one_tab_stop_each() {
    let mut app = app();
    let (handle, view) = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Light);
        gpui_kit::open_window(options(), cx, |_, cx| {
            cx.new(|cx| CommandSurface {
                workspace: ApplicationWorkspace::new("tools-workspace", "Tools", "Documents", cx)
                    .embedded(),
                appearance,
                rail: SidebarRail::new("rail", "Workspace", px(92.)),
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
        for scheme in Scheme::ALL {
            appearance.set_scheme(scheme, cx);
            for (density, height, inset) in [
                (Density::Tiny, 24., 8.),
                (Density::Compact, 28., 10.),
                (Density::Comfortable, 32., 12.),
                (Density::Spacious, 40., 16.),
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
