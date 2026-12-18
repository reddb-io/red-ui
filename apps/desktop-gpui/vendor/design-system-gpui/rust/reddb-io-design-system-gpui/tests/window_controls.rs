use reddb_design_system_gpui::{
    Assets, MotionLevel,
    base::{Appearance, Density, Navbar, Scheme, WindowControlAction, WindowControls},
    gpui::{
        self, AppContext as _, Bounds, Context, ElementId, HeadlessAppContext, IntoElement, Render,
        Role, Window, WindowBounds, WindowOptions, open_window, point, px, size,
        test::TestWindowExt as _,
    },
};
use std::{cell::RefCell, rc::Rc, sync::Arc};

struct TitleBar {
    appearance: Appearance,
    maximized: Option<bool>,
    pressed: Rc<RefCell<Vec<WindowControlAction>>>,
}
impl Render for TitleBar {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let pressed = self.pressed.clone();
        let mut controls = WindowControls::new(&self.appearance, "window")
            .on_action(move |action, _, _| pressed.borrow_mut().push(action));
        if let Some(maximized) = self.maximized {
            controls = controls.maximized(maximized);
        }
        Navbar::new(&self.appearance, "title", "Red UI")
            .logo(true)
            .window_controls(controls)
    }
}

fn button(path: &'static str) -> ElementId {
    (ElementId::from("window"), path).into()
}

#[test]
fn title_bar_draws_our_window_buttons_in_every_appearance() {
    let text = gpui::platform::current_platform(true).text_system();
    let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(Assets));
    let pressed = Rc::new(RefCell::new(Vec::new()));
    let (handle, view) = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Dark).with_motion(MotionLevel::Calm);
        let pressed = pressed.clone();
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(Bounds {
                    origin: point(px(0.), px(0.)),
                    size: size(px(640.), px(200.)),
                })),
                focus: false,
                show: false,
                ..Default::default()
            },
            cx,
            |_, cx| {
                cx.new(|_| TitleBar {
                    appearance,
                    maximized: None,
                    pressed,
                })
            },
        )
        .unwrap()
    });
    app.update_window(handle, |_, window, cx| {
        for scheme in Scheme::ALL {
            for density in Density::ALL {
                view.update(cx, |view, cx| {
                    view.appearance.set_scheme(scheme, cx);
                    view.appearance = view.appearance.region(Some(density));
                    view.maximized = None;
                    cx.notify();
                });
                window.render_frame(cx);
                assert_eq!(window.find("window").role(), Some(Role::Group));
                // The window starts restored, so the middle button maximizes it.
                assert!(
                    window
                        .try_find(button("reddb/icons/window-restore.svg"))
                        .is_none()
                );
                for path in [
                    "reddb/icons/window-minimize.svg",
                    "reddb/icons/window-maximize.svg",
                    "reddb/icons/x.svg",
                ] {
                    assert_eq!(window.find(button(path)).role(), Some(Role::Button));
                }
                pressed.borrow_mut().clear();
                window.click(button("reddb/icons/window-minimize.svg"), cx);
                window.click(button("reddb/icons/window-maximize.svg"), cx);
                window.click(button("reddb/icons/x.svg"), cx);
                assert_eq!(
                    *pressed.borrow(),
                    vec![
                        WindowControlAction::Minimize,
                        WindowControlAction::Maximize,
                        WindowControlAction::Close
                    ]
                );
                view.update(cx, |view, cx| {
                    view.maximized = Some(true);
                    cx.notify();
                });
                window.render_frame(cx);
                assert!(
                    window
                        .try_find(button("reddb/icons/window-maximize.svg"))
                        .is_none()
                );
                window.click(button("reddb/icons/window-restore.svg"), cx);
                assert_eq!(pressed.borrow().last(), Some(&WindowControlAction::Restore));
            }
        }
    })
    .unwrap();
}
