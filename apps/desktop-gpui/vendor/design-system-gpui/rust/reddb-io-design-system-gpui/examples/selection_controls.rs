use reddb_design_system_gpui::{
    base::{Appearance, Combobox, Density, Scheme, Select, SelectOption},
    gpui::{
        AppContext, Context, IntoElement, ParentElement, Render, SharedString, Subscription,
        TitlebarOptions, Window, WindowBounds, WindowOptions, open_window, px, size,
    },
    gpui::{Styled as _, div},
    run,
};

struct Preferences {
    appearance: Appearance,
    density: Density,
    environment: Select,
    region: Combobox,
    confirmed: Option<SharedString>,
    _subscriptions: [Subscription; 2],
}

impl Preferences {
    fn new(appearance: Appearance, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let environment = Select::new(
            &appearance,
            [
                SelectOption::new("local", "Local"),
                SelectOption::new("staging", "Homologação").disabled(true),
                SelectOption::new("production", "Produção"),
            ],
            window,
            cx,
        );
        environment.selection().set_value(Some("local"), window, cx);
        let region = Combobox::new(
            &appearance,
            [
                SelectOption::new("gru", "São Paulo"),
                SelectOption::new("lis", "Lisboa · C:/Projects/RedDB/design-system")
                    .keywords(["Portugal"]),
                SelectOption::new("fra", "Frankfurt"),
            ],
            window,
            cx,
        );
        let subscriptions = [
            environment.selection().on_change(window, cx, Self::confirm),
            region.selection().on_change(window, cx, Self::confirm),
        ];
        Self {
            appearance,
            density: Density::Comfortable,
            environment,
            region,
            confirmed: None,
            _subscriptions: subscriptions,
        }
    }

    fn confirm(&mut self, value: Option<&SharedString>, _: &mut Window, cx: &mut Context<Self>) {
        self.confirmed = value.cloned();
        cx.notify();
    }
}

impl Render for Preferences {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let appearance = self.appearance.region(Some(self.density));
        appearance
            .canvas()
            .child(
                self.environment
                    .render(&appearance, "environment", "Ambiente"),
            )
            .child(
                div().w(px(150.)).child(
                    self.region
                        .render(&appearance, "region", "Região")
                        .placeholder("Selecione uma região"),
                ),
            )
    }
}

fn main() {
    run(Scheme::Light, |cx, appearance| {
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, size(px(480.), px(340.)), cx)),
                titlebar: Some(TitlebarOptions {
                    title: Some("RedDB · Base GPUI".into()),
                    ..Default::default()
                }),
                ..Default::default()
            },
            cx,
            |window, cx| cx.new(|cx| Preferences::new(appearance, window, cx)),
        )
        .expect("open the RedDB selection example");
        cx.activate(true);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        self, Bounds, HeadlessAppContext, Role,
        component::ActiveTheme as _,
        point,
        test::{TestQueryExt as _, TestWindowExt as _},
    };
    use std::{sync::Arc, time::Duration};

    #[test]
    fn vendored_base_selects_and_filters_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(640.), px(500.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |window, cx| cx.new(|cx| Preferences::new(appearance, window, cx)),
            )
            .unwrap()
        });
        for scheme in Scheme::ALL {
            for density in Density::ALL {
                app.update_window(handle, |_, window, cx| {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.density = density;
                        view.environment
                            .selection()
                            .set_value(Some("local"), window, cx);
                        view.region.selection().set_value(None, window, cx);
                        view.confirmed = None;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    let appearance = view.read(cx).appearance.region(Some(density));
                    let height = appearance.control_height(None);
                    assert_eq!(cx.theme().background, appearance.palette().canvas.gpui());
                    assert_eq!(cx.theme().list_active, appearance.palette().selected.gpui());
                    for id in ["environment", "region"] {
                        assert_eq!(window.find(id).role(), Some(Role::ComboBox));
                        assert_eq!(window.within(id).find("input").bounds().size.height, height);
                    }
                    window.within("environment").click("input", cx);
                    window.press("down", cx);
                    window.press("enter", cx);
                    assert!(
                        view.read(cx).confirmed.is_none(),
                        "disabled option was confirmed"
                    );
                    window.press("down", cx);
                    window.press("enter", cx);
                })
                .unwrap();
                app.run_until_parked();
                app.update_window(handle, |_, window, cx| {
                    assert_eq!(view.read(cx).confirmed.as_deref(), Some("production"));
                    assert_eq!(
                        view.read(cx)
                            .environment
                            .selection()
                            .value(cx)
                            .map(AsRef::as_ref),
                        Some("production")
                    );
                    window.within("region").click("input", cx);
                    window.render_frame(cx);
                    let search = window.find_all_by_role(Role::TextInput);
                    assert_eq!(search.len(), 1);
                    assert_eq!(search[0].focused(), Some(true));
                    let trigger = window.within("region").find("input").bounds();
                    let input = search[0].bounds();
                    assert!(
                        input.size.width > trigger.size.width,
                        "popup inherits narrow toolbar width"
                    );
                    assert!(input.right() <= window.viewport_size().width);
                    window.input("portgual", cx);
                })
                .unwrap();
                app.advance_clock(Duration::from_secs(1));
                app.run_until_parked();
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    let menu = window.within("region");
                    assert_eq!(menu.find("lis").role(), Some(Role::Label));
                    assert!(menu.try_find("gru").is_none());
                    window.press("down", cx);
                    window.press("enter", cx);
                })
                .unwrap();
                app.run_until_parked();
                app.update_window(handle, |_, _, cx| {
                    assert_eq!(view.read(cx).confirmed.as_deref(), Some("lis"));
                    assert_eq!(
                        view.read(cx)
                            .region
                            .selection()
                            .value(cx)
                            .map(AsRef::as_ref),
                        Some("lis")
                    );
                })
                .unwrap();
            }
        }
        app.update_window(handle, |_, window, cx| {
            let options = || [
                SelectOption::new("local", "Local"),
                SelectOption::new("staging", "Homologação").disabled(true),
            ];
            let single = view.read(cx).environment.selection().clone();
            single.set_value(Some("staging"), window, cx);
            assert!(single.value(cx).is_none());

            let combo = view.read(cx).region.selection().clone();
            combo.set_options(options(), window, cx);
            combo.set_value(Some("local"), window, cx);
            combo.set_options(options(), window, cx);
            assert_eq!(combo.value(cx).map(AsRef::as_ref), Some("local"));
            combo.set_options([SelectOption::new("local", "Local").disabled(true)], window, cx);
            assert!(combo.value(cx).is_none());

            let appearance = view.read(cx).appearance.clone();
            let multi = reddb_design_system_gpui::base::SearchSelect::new(
                &appearance, options(), window, cx,
            );
            multi.set_values(
                &["staging".into(), "local".into(), "missing".into(), "local".into()],
                window,
                cx,
            );
            assert_eq!(multi.values(cx), vec![SharedString::from("local")]);
        })
        .unwrap();
    }
}
