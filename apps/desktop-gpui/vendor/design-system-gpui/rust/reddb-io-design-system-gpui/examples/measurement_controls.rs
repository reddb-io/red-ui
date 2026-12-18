use reddb_design_system_gpui::{
    automation::Runner,
    base::{
        Appearance, Density, Meter, MeterLayout, NumberField, NumberFieldOptions, NumberFieldState,
        Scheme, Tone,
    },
    gpui::{
        AppContext as _, Context, ElementId, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, Styled as _, Subscription, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

const INITIAL: f64 = 20.;
const MIN: f64 = 10.;
const MAX: f64 = 40.;

fn step_id(field: &'static str, step: &'static str) -> ElementId {
    (ElementId::from(field), step).into()
}

struct Limits {
    appearance: Appearance,
    limit: NumberFieldState,
    locked: NumberFieldState,
    current: Option<f64>,
    changes: u32,
    _subscription: Subscription,
}

impl Limits {
    fn new(appearance: Appearance, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let limit = NumberFieldState::new(
            window,
            cx,
            NumberFieldOptions {
                value: Some(INITIAL),
                min: Some(MIN),
                max: Some(MAX),
                step: 5.,
            },
        )
        .unwrap();
        let locked = NumberFieldState::new(
            window,
            cx,
            NumberFieldOptions {
                value: Some(4.),
                ..NumberFieldOptions::default()
            },
        )
        .unwrap();
        let subscription = limit.on_change(window, cx, |view, value, _, cx| {
            view.current = value;
            view.changes += 1;
            cx.notify();
        });
        Self {
            appearance,
            limit,
            locked,
            current: Some(INITIAL),
            changes: 0,
            _subscription: subscription,
        }
    }
}

impl Render for Limits {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        appearance.canvas().size_full().child(
            div()
                .id("limits")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .items_start()
                .gap(appearance.spatial().layout_gap_sm())
                .child(
                    div()
                        .w(px(330.))
                        .flex()
                        .flex_col()
                        .gap(appearance.spatial().gap_md())
                        .child(
                            NumberField::new(
                                appearance,
                                "quota",
                                "Limite de requisições",
                                &self.limit,
                            )
                            .step_labels("Diminuir limite", "Aumentar limite"),
                        )
                        .child(
                            Meter::new(
                                appearance,
                                "quota-meter",
                                "Capacidade configurada",
                                self.current.unwrap_or(MIN),
                            )
                            .range(MIN, MAX)
                            .tone(Tone::Success)
                            .format_value(|value| format!("{value} req/s").into()),
                        )
                        .child(
                            NumberField::new(appearance, "locked", "Workers fixos", &self.locked)
                                .step_labels("Diminuir workers", "Aumentar workers")
                                .disabled(true),
                        )
                        .child(
                            Meter::new(appearance, "inline-meter", "Capacidade reservada", 75.)
                                .layout(MeterLayout::Inline)
                                .label_hidden(true),
                        ),
                ),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "limits" => Scheme::ALL
            .into_iter()
            .find(|item| item.key() == scheme)
            .zip(Density::ALL.into_iter().find(|item| item.key() == density)),
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: measurement_controls --agent limits <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(540.), px(470.));
        let (handle, view) = open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                show: false,
                focus: false,
                ..Default::default()
            },
            cx,
            |window, cx| {
                window.resize(extent);
                cx.new(|cx| Limits::new(appearance.region(Some(density)), window, cx))
            },
        )
        .expect("open measurement controls");
        Runner::new("limits", "limits")
            .allow_clicks([
                step_id("quota", "decrement"),
                step_id("quota", "increment"),
                step_id("locked", "increment"),
            ])
            .with_details(move |_, _, cx| {
                let view = view.read(cx);
                serde_json::json!({
                    "density": density.key(),
                    "value": view.limit.value(cx),
                    "changes": view.changes,
                })
            })
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        self, Bounds, HeadlessAppContext, Role, point, test::TestWindowExt as _,
    };
    use std::sync::Arc;

    #[test]
    fn synced_number_field_steps_and_updates_the_meter_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(540.), px(470.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |window, cx| cx.new(|cx| Limits::new(appearance, window, cx)),
            )
            .unwrap()
        });
        for scheme in Scheme::ALL {
            for density in Density::ALL {
                let increment = step_id("quota", "increment");
                let decrement = step_id("quota", "decrement");
                app.update_window(handle, |_, window, cx| {
                    cx.set_reduce_motion(scheme == Scheme::Dark);
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.appearance = view.appearance.region(Some(density));
                        view.limit.set_value(Some(INITIAL), window, cx);
                        view.current = Some(INITIAL);
                        view.changes = 0;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    assert_eq!(
                        window.find(increment.clone()).label(),
                        Some("Aumentar limite")
                    );
                    assert_eq!(
                        window.find(step_id("locked", "increment")).disabled(),
                        Some(true)
                    );
                    assert_eq!(window.find("quota-meter").role(), Some(Role::Meter));
                    assert_eq!(window.find("quota-meter").value(), Some("20 req/s"));
                    assert_eq!(
                        window.find("inline-meter").label(),
                        Some("Capacidade reservada")
                    );
                    assert_eq!(window.find("inline-meter").value(), Some("75%"));
                    let appearance = &view.read(cx).appearance;
                    let fill = appearance.palette().success.gpui();
                    let thickness = appearance.spatial().gap_md().as_f32() * window.scale_factor();
                    assert!(window.painted_quads().iter().any(|quad| {
                        quad.background.as_solid() == Some(fill)
                            && (quad.bounds.size.height.0 - thickness).abs() < 0.5
                    }));
                    window.click(increment.clone(), cx);
                })
                .unwrap();
                // Native input changes are delivered to the owning view after
                // the update that handled the input has completed.
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    assert_eq!(view.read(cx).limit.value(cx), Some(25.));
                    assert_eq!(window.find("quota-meter").value(), Some("25 req/s"));
                    window.press("up", cx);
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    assert_eq!(view.read(cx).limit.value(cx), Some(30.));
                    for _ in 0..4 {
                        window.click(increment.clone(), cx);
                    }
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    assert_eq!(view.read(cx).limit.value(cx), Some(MAX));
                    assert_eq!(view.read(cx).changes, 4);
                    window.click(decrement, cx);
                })
                .unwrap();
                app.update_window(handle, |_, window, cx| {
                    window.render_frame(cx);
                    assert_eq!(window.find("quota-meter").value(), Some("35 req/s"));
                })
                .unwrap();
            }
        }
    }
}
