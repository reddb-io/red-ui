use reddb_design_system_gpui::{
    base::{Appearance, Checkbox, CheckboxState, Density, RadioGroup, RadioOption, Scheme, Switch},
    gpui::{
        AppContext, Context, IntoElement, ParentElement, Render, Window, WindowOptions, open_window,
    },
    run,
};

struct Preferences {
    appearance: Appearance,
    density: Density,
    checkbox: CheckboxState,
    notifications: bool,
    delivery: Option<usize>,
}

impl Preferences {
    fn new(appearance: Appearance) -> Self {
        Self {
            appearance,
            density: Density::Comfortable,
            checkbox: CheckboxState::Indeterminate,
            notifications: false,
            delivery: Some(10),
        }
    }
}

impl Render for Preferences {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = self.appearance.region(Some(self.density));
        appearance
            .canvas()
            .child(
                Checkbox::new(&appearance, "updates", "Atualizações", self.checkbox).on_change(
                    cx.listener(|view, state, _, cx| {
                        view.checkbox = *state;
                        cx.notify();
                    }),
                ),
            )
            .child(
                Switch::new(
                    &appearance,
                    "notifications",
                    "Notificações",
                    self.notifications,
                )
                .on_change(cx.listener(|view, value, _, cx| {
                    view.notifications = *value;
                    cx.notify();
                })),
            )
            .child(
                RadioGroup::new(
                    &appearance,
                    "delivery",
                    "Frequência",
                    [
                        RadioOption::new(10, "Imediata"),
                        RadioOption::new(20, "Diária").disabled(true),
                        RadioOption::new(30, "Semanal").description("Uma mensagem por semana"),
                    ],
                )
                .selected(self.delivery)
                .on_change(cx.listener(|view, id, _, cx| {
                    view.delivery = Some(*id);
                    cx.notify();
                })),
            )
            .child(
                Checkbox::new(
                    &appearance,
                    "managed",
                    "Gerenciado pela organização",
                    CheckboxState::Checked,
                )
                .disabled(true)
                .on_change(cx.listener(|_, _, _, _| panic!("disabled checkbox was activated"))),
            )
    }
}

fn main() {
    run(Scheme::Light, |cx, appearance| {
        open_window(WindowOptions::default(), cx, |_, cx| {
            cx.new(|_| Preferences::new(appearance))
        })
        .expect("open the RedDB preferences");
        cx.activate(true);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        self, Bounds, ElementId, HeadlessAppContext, Role, WindowBounds,
        component::ActiveTheme as _,
        point, px, size,
        test::{TestQueryExt as _, TestWindowExt as _},
    };
    use std::sync::Arc;

    #[test]
    fn the_base_consumer_renders_and_handles_input_at_every_appearance() {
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
                |_, cx| cx.new(|_| Preferences::new(appearance)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            let delivery = ElementId::from("delivery");
            for scheme in Scheme::ALL {
                for (density, target, glyph, track) in [
                    (Density::Tiny, 24., 12., 20.),
                    (Density::Compact, 24., 16., 22.),
                    (Density::Comfortable, 24., 16., 24.),
                    (Density::Spacious, 32., 20., 32.),
                ] {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.density = density;
                        view.checkbox = CheckboxState::Indeterminate;
                        view.notifications = false;
                        view.delivery = Some(10);
                        cx.notify();
                    });
                    window.render_frame(cx);
                    let appearance = &view.read(cx).appearance;
                    assert_eq!(cx.theme().background, appearance.palette().canvas.gpui());
                    let selected_fill = appearance.palette().primary.gpui();
                    assert_eq!(window.find("updates").role(), Some(Role::CheckBox));
                    assert_eq!(window.find("updates").bounds().size.height, px(target));
                    assert_eq!(window.find("notifications").role(), Some(Role::Switch));
                    assert_eq!(
                        window.find("notifications").bounds().size.height,
                        px(target)
                    );
                    assert_eq!(window.find_all_by_role(Role::RadioButton).len(), 3);
                    let has_fill = |window: &Window, width, height, fill| {
                        let expected = size(px(width), px(height)).scale(window.scale_factor());
                        window.painted_quads().iter().any(|quad| {
                            (quad.bounds.size.width.as_f32() - expected.width.as_f32()).abs() <= 0.5
                                && (quad.bounds.size.height.as_f32() - expected.height.as_f32())
                                    .abs()
                                    <= 0.5
                                && quad.background.as_solid() == Some(fill)
                        })
                    };
                    assert!(
                        has_fill(window, glyph, glyph, selected_fill),
                        "{scheme:?} {density:?} choice fill"
                    );
                    window.click("updates", cx);
                    assert_eq!(view.read(cx).checkbox, CheckboxState::Checked);
                    window.click("managed", cx);
                    window.click("notifications", cx);
                    assert!(view.read(cx).notifications);
                    // Leave the switch, so it paints its resting fill.
                    window.hover("updates", cx);
                    assert!(
                        has_fill(window, track * 1.75, track, selected_fill),
                        "{scheme:?} {density:?} switch fill"
                    );
                    window.click((delivery.clone(), "10"), cx);
                    window.press("down", cx);
                    assert_eq!(view.read(cx).delivery, Some(30));
                    assert_eq!(window.find((delivery.clone(), "30")).focused(), Some(true));
                    window.press("down", cx);
                    assert_eq!(view.read(cx).delivery, Some(10));
                }
            }
        })
        .unwrap();
    }
}
