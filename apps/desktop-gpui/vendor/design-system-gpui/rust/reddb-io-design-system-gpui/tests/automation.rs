#![cfg(feature = "test-support")]

use reddb_design_system_gpui::automation::{Action, Automation, Error, Observation, Target};
use reddb_design_system_gpui::gpui::component::Disableable;
use reddb_design_system_gpui::gpui::test::TestQueryExt;
use reddb_design_system_gpui::gpui::{
    self, AppContext, Bounds, Context, HeadlessAppContext, InteractiveElement, IntoElement,
    ParentElement, Render, Role, StatefulInteractiveElement, Styled, TestSupportExt, Window,
    WindowBounds, WindowOptions, div, point, px, size,
};
use reddb_design_system_gpui::{Appearance, ButtonStyle, Scheme};
use std::sync::Arc;

struct Counter {
    appearance: Appearance,
    count: u32,
}

impl Render for Counter {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let total = format!("Total: {}", self.count);
        self.appearance
            .canvas()
            .size_full()
            .flex()
            .flex_col()
            .child(
                div()
                    .id("counter")
                    .test_support()
                    .flex()
                    .flex_col()
                    .child(
                        self.appearance
                            .button("increment", "Adicionar item", ButtonStyle::Primary, None)
                            .on_click(cx.listener(|view, _, _, cx| {
                                view.count += 1;
                                cx.notify();
                            })),
                    )
                    .child(
                        self.appearance
                            .button("unavailable", "Adicionar item", ButtonStyle::Outline, None)
                            .disabled(true),
                    )
                    .child(
                        div()
                            .id("total")
                            .test_support()
                            .role(Role::Status)
                            .aria_label(total.clone())
                            .child(total),
                    ),
            )
            .child(self.appearance.button(
                "outside",
                "Fora do contador",
                ButtonStyle::Outline,
                None,
            ))
    }
}

fn click_target(observation: &Observation) -> Target {
    let mut matches = observation.controls.iter().filter(|control| {
        control.id == "increment"
            && control.role == Some(Role::Button)
            && control.label.as_deref() == Some("Adicionar item")
            && control.can_click
    });
    let target = matches.next().unwrap().target;
    assert!(matches.next().is_none());
    target
}

#[test]
fn observes_acts_and_verifies_using_the_exported_kit() {
    let text = gpui::platform::current_platform(true).text_system();
    let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(gpui::assets::Assets));
    let (handle, counter) = app
        .update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            gpui::open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(560.), px(340.)),
                    })),
                    show: false,
                    focus: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Counter {
                        appearance,
                        count: 0,
                    })
                },
            )
        })
        .unwrap();

    app.update_window(handle, |_, window, cx| {
        let mut automation = Automation::new(window, "counter");
        let before = automation.observe(window, cx).unwrap();
        assert!(
            !before
                .controls
                .iter()
                .any(|control| { control.label.as_deref() == Some("Fora do contador") })
        );
        let disabled = before
            .controls
            .iter()
            .find(|control| control.disabled == Some(true))
            .unwrap();
        assert_eq!(
            automation.act(Action::Click(disabled.target), window, cx),
            Err(Error::NotActionable)
        );

        let target = click_target(&before);
        let verify = |window: &Window, cx: &gpui::App| {
            counter.read(cx).count == 1 && window.try_find_by_label("Total: 1").is_some()
        };
        assert!(!automation.verify(window, cx, verify).unwrap());
        automation.act(Action::Click(target), window, cx).unwrap();
        assert!(automation.verify(window, cx, verify).unwrap());
        assert_eq!(
            automation.act(Action::Click(target), window, cx),
            Err(Error::StaleObservation)
        );

        let after = automation.observe(window, cx).unwrap();
        assert!(after.revision > before.revision);
        let fresh_target = click_target(&after);
        counter.update(cx, |view, cx| {
            view.count = 8;
            cx.notify();
        });
        assert_eq!(
            automation.act(Action::Click(fresh_target), window, cx),
            Err(Error::StaleObservation)
        );
        assert_eq!(counter.read(cx).count, 8);
        assert_eq!(
            Automation::new(window, "missing")
                .observe(window, cx)
                .unwrap_err(),
            Error::ScopeUnavailable
        );
    })
    .unwrap();
}
