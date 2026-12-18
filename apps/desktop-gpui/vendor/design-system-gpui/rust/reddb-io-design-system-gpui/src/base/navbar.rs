use super::{Link, WindowControls};
use crate::{Appearance, TextRole, TypeRole as _};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, InteractiveElement as _, IntoElement,
    ParentElement as _, RenderOnce, Role, SharedString, StatefulInteractiveElement as _,
    Styled as _, TestSupportExt as _, Window, WindowControlArea, div, px,
};

// Match the application masthead's horizontal Mark and mandatory clearspace.
const SYMBOL: f32 = 20.;
const CLEARSPACE: f32 = SYMBOL / 4.;

/// An expanded desktop masthead with optional identity, destinations and actions.
#[derive(IntoElement)]
pub struct Navbar {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    show_logo: bool,
    home: Option<Link>,
    leading: Option<AnyElement>,
    links: Vec<Link>,
    actions: Option<AnyElement>,
    window_controls: Option<WindowControls>,
}

impl Navbar {
    /// Creates a named navigation landmark. The Logo is omitted until requested.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            show_logo: false,
            home: None,
            leading: None,
            links: Vec::new(),
            actions: None,
            window_controls: None,
        }
    }

    /// Shows or hides the standard horizontal RedDB Logo.
    pub fn logo(mut self, show: bool) -> Self {
        self.show_logo = show;
        self
    }

    /// Makes the Logo a named link and passes the destination to the application's router.
    /// The Logo is observed at `(id, "logo")` in both forms.
    pub fn logo_link(
        mut self,
        label: impl Into<SharedString>,
        href: impl Into<SharedString>,
        open: impl Fn(&str, &ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.show_logo = true;
        self.home = Some(Link::new(
            &self.appearance,
            (self.id.clone(), "logo"),
            label,
            href,
            open,
        ));
        self
    }

    /// Places content beside the identity even when the Logo is hidden.
    pub fn leading(mut self, content: impl IntoElement) -> Self {
        self.leading = Some(content.into_any_element());
        self
    }

    /// Places the supplied destinations in the given order after the identity.
    pub fn links(mut self, links: impl IntoIterator<Item = Link>) -> Self {
        self.links = links.into_iter().collect();
        self
    }

    /// Places product-owned controls on the trailing side of the masthead.
    pub fn actions(mut self, content: impl IntoElement) -> Self {
        self.actions = Some(content.into_any_element());
        self
    }

    /// Makes the bar a desktop title bar: it drags the window, a double click
    /// maximizes or restores it, and the window buttons sit flush with its trailing edge.
    pub fn window_controls(mut self, controls: WindowControls) -> Self {
        self.window_controls = Some(controls);
        self
    }
}

impl RenderOnce for Navbar {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let tokens = &appearance.system.tokens;
        let (_, height) = tokens.content_control_heights(appearance.density());
        let rule = tokens.measure_colors(appearance.scheme()).muted_surface;
        let logo = self.show_logo.then(|| {
            let mark = appearance.brand_mark_at(px(SYMBOL));
            let box_with_clearspace = div().p(px(CLEARSPACE)).child(mark);
            if let Some(home) = self.home {
                home.content(box_with_clearspace).into_any_element()
            } else {
                box_with_clearspace
                    .id((self.id.clone(), "logo"))
                    .test_support()
                    .role(Role::Image)
                    .aria_label("RedDB")
                    .into_any_element()
            }
        });
        let gap = appearance.spatial().gap_md();
        let row = div()
            .w_full()
            .min_h(height.max(px(SYMBOL + 2. * CLEARSPACE)))
            .flex()
            .items_center()
            .gap(gap)
            .px(appearance.spatial().inset_md())
            .children(logo)
            .children(self.leading)
            .children(self.links)
            .children(self.actions.map(|actions| {
                div()
                    .flex()
                    .items_center()
                    .ml_auto()
                    .flex_shrink_0()
                    .child(actions)
            }));
        let bar = match self.window_controls {
            Some(controls) => div()
                .flex()
                .items_stretch()
                .w_full()
                .child(
                    div()
                        .id((self.id.clone(), "title-bar"))
                        .flex_1()
                        .min_w_0()
                        .flex()
                        .window_control_area(WindowControlArea::Drag)
                        .on_click(|event, window, _| {
                            if event.click_count() == 2 {
                                zoom_from_title_bar(window);
                            }
                        })
                        .child(row),
                )
                .child(controls)
                .into_any_element(),
            None => row.into_any_element(),
        };
        div()
            .id(self.id)
            .test_support()
            .role(Role::Navigation)
            .aria_label(self.label)
            .w_full()
            .bg(appearance.palette().navigation.gpui())
            .text_color(appearance.palette().ink.gpui())
            .font_family(appearance.sans_family())
            .type_role(appearance, TextRole::Body)
            .border_b_1()
            .border_color(rule.gpui())
            .child(bar)
    }
}

// Windows maximizes a caption on double click by itself; macOS follows the user's
// Dock preference; elsewhere the bar zooms the window.
#[cfg(target_os = "windows")]
fn zoom_from_title_bar(_: &mut Window) {}
#[cfg(target_os = "macos")]
fn zoom_from_title_bar(window: &mut Window) {
    window.titlebar_double_click();
}
#[cfg(not(any(target_os = "windows", target_os = "macos")))]
fn zoom_from_title_bar(window: &mut Window) {
    window.zoom_window();
}
