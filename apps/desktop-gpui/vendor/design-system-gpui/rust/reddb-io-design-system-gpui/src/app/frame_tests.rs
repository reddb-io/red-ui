use crate::Appearance;
use crate::{Scheme, app::SidebarLayout};
use gpui_kit::test::TestQueryExt as _;
use gpui_kit::{
    AppContext as _, Bounds, Context, HeadlessAppContext, InteractiveElement as _, IntoElement,
    ParentElement as _, Render, Role, Styled as _, TestSupportExt as _, Window, WindowBounds,
    WindowOptions, div, open_window, platform, point, px, size, test::TestWindowExt as _,
};
use std::sync::Arc;

struct Frame {
    appearance: Appearance,
    header: bool,
    panels: bool,
}

impl Render for Frame {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let tag = |id: &'static str| div().id(id).test_support().w(px(40.)).h(px(24.));
        let mut layout = SidebarLayout::new(a)
            .rail(tag("rail").h_full())
            .sidebar(tag("menu"))
            .menu_footer(tag("settings"))
            .sidebar_label("Databases")
            .page_title(tag("breadcrumb"))
            .tools(tag("toggle"))
            .secondary_panel(tag("schema"))
            .secondary_panel_label("Schema")
            .secondary_panel_open(self.panels)
            .bottom_panel(tag("terminal"))
            .bottom_panel_label("Terminal")
            .bottom_panel_open(self.panels)
            .child(tag("table"));
        if self.header {
            layout = layout.header(tag("navbar"));
        }
        a.canvas().size_full().child(layout)
    }
}

fn open(header: bool, panels: bool) -> (HeadlessAppContext, gpui_kit::AnyWindowHandle) {
    let text = platform::current_platform(true).text_system();
    let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(crate::Assets));
    let handle = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Light);
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(Bounds {
                    origin: point(px(0.), px(0.)),
                    size: size(px(1280.), px(800.)),
                })),
                focus: false,
                show: false,
                ..Default::default()
            },
            cx,
            |_, cx| cx.new(|_| Frame { appearance, header, panels }),
        )
        .unwrap()
        .0
    });
    (app, handle)
}

#[test]
fn the_title_row_shares_the_rail_line_and_the_panels_take_the_far_edge_and_the_foot() {
    let (mut app, handle) = open(false, true);
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let rail = window.find("rail").bounds();
        let menu = window.find("sidebar-layout-sidebar").bounds();
        let title = window.find("breadcrumb").bounds();
        let table = window.find("table").bounds();
        let schema = window.find("sidebar-layout-secondary-panel").bounds();
        let terminal = window.find("sidebar-layout-bottom-panel").bounds();
        assert_eq!(window.find_by_label("Databases").role(), Some(Role::Complementary));
        assert_eq!(window.find_by_label("Schema").role(), Some(Role::Complementary));
        assert_eq!(window.find_by_label("Terminal").role(), Some(Role::Region));
        assert_eq!(window.find("sidebar-layout-main").role(), Some(Role::Main));
        assert_eq!(rail.top(), px(0.));
        assert!(title.left() >= menu.right() && title.top() < table.top());
        assert!(title.top() - rail.top() <= px(24.), "the title row starts on the rail's first line");
        assert!(table.right() <= schema.left() && schema.right() == px(1280.));
        assert!(terminal.top() >= table.bottom() && terminal.right() <= schema.left());
        assert_eq!(terminal.bottom(), px(800.));
        // The footer toolbar sits at the foot of the menu, under the menu's content.
        let footer = window.find("sidebar-layout-menu-footer").bounds();
        assert_eq!(footer.bottom(), menu.bottom());
        assert!(footer.top() >= window.find("menu").bounds().bottom());
        assert!(window.find("settings").bounds().top() >= footer.top());
    })
    .unwrap();
}

#[test]
fn a_header_takes_the_title_and_the_tools_and_closed_panels_leave_no_trace() {
    let (mut app, handle) = open(true, false);
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        let bar = window.find("sidebar-layout-header").bounds();
        assert_eq!(window.find("sidebar-layout-header").role(), Some(Role::Banner));
        for id in ["navbar", "breadcrumb", "toggle"] {
            let element = window.find(id).bounds();
            assert!(element.top() >= bar.top() && element.bottom() <= bar.bottom(), "{id} sits in the header row");
        }
        assert!(window.find("rail").bounds().top() >= bar.bottom());
        assert!(window.try_find("sidebar-layout-secondary-panel").is_none());
        assert!(window.try_find("sidebar-layout-bottom-panel").is_none());
        assert!(window.try_find("schema").is_none());
    })
    .unwrap();
}
