use reddb_design_system_gpui::{
    automation::Runner,
    base::{
        Appearance, AppearanceSwitch, Density, Scheme, Slider, SliderState, ToggleButton, ToggleGroup, ToggleOption,
    },
    gpui::{
        AppContext as _, Context, ElementId, Entity, InteractiveElement as _, IntoElement,
        ParentElement as _, Render, SharedString, Styled as _, TestSupportExt as _, Window,
        WindowBounds, WindowOptions, div, open_window, px, size,
    },
};

struct Controls {
    appearance: Appearance,
    pinned: bool,
    layout: SharedString,
    zoom: Entity<SliderState>,
    range: Entity<SliderState>,
    locked: Entity<SliderState>,
}

impl Controls {
    fn new(appearance: Appearance, cx: &mut Context<Self>) -> Self {
        Self {
            appearance,
            pinned: false,
            layout: "list".into(),
            zoom: cx.new(|_| SliderState::new().step(5.).default_value(40.)),
            range: cx.new(|_| SliderState::new().step(5.).default_value((20., 70.))),
            locked: cx.new(|_| SliderState::new().default_value(35.)),
        }
    }
}

impl Render for Controls {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        self.appearance.canvas().size_full().child(
            div()
                .id("controls")
                .test_support()
                .size_full()
                .flex()
                .flex_col()
                .items_start()
                .gap(self.appearance.spatial().gap_md())
                .child(
                    ToggleButton::new(&self.appearance, "pin", "Fixar painel", self.pinned)
                        .on_change(cx.listener(|view, pressed, _, cx| {
                            view.pinned = *pressed;
                            cx.notify();
                        })),
                )
                .child(
                    ToggleGroup::new(
                        &self.appearance,
                        "layout",
                        "Modo de exibição",
                        [
                            ToggleOption::new("list", "Lista"),
                            ToggleOption::new("legacy", "Legado").disabled(true),
                            ToggleOption::new("grid", "Grade"),
                        ],
                    )
                    .value(self.layout.clone())
                    .on_change(cx.listener(
                        |view, value: &SharedString, _, cx| {
                            view.layout = value.clone();
                            cx.notify();
                        },
                    )),
                )
                .child(div().w_full().child(Slider::new(
                    &self.appearance,
                    "zoom",
                    "Zoom",
                    &self.zoom,
                )))
                .child(
                    div().w_full().child(
                        Slider::new(&self.appearance, "range", "Limite superior", &self.range)
                            .start_label("Limite inferior"),
                    ),
                )
                .child(
                    div().w_full().child(
                        Slider::new(&self.appearance, "locked", "Somente leitura", &self.locked)
                            .disabled(true),
                    ),
                )
                .child(
                    AppearanceSwitch::new(&self.appearance, "appearance")
                        .on_scheme({
                            let owner = cx.weak_entity();
                            move |scheme, _, cx| {
                                let _ = owner.update(cx, |view, cx| {
                                    view.appearance.set_scheme(scheme, cx);
                                    cx.notify();
                                });
                            }
                        })
                        .on_density({
                            let owner = cx.weak_entity();
                            move |density, _, cx| {
                                let _ = owner.update(cx, |view, cx| {
                                    view.appearance = view.appearance.region(Some(density));
                                    cx.notify();
                                });
                            }
                        }),
                ),
        )
    }
}

fn main() -> std::process::ExitCode {
    let args: Vec<_> = std::env::args().skip(1).collect();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "controls" => {
            let scheme = Scheme::ALL.into_iter().find(|item| item.key() == scheme);
            let density = Density::ALL.into_iter().find(|item| item.key() == density);
            scheme.zip(density)
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: adjustment_controls --agent controls <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(520.), px(620.));
        let (handle, _) = open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, extent, cx)),
                show: false,
                focus: false,
                ..Default::default()
            },
            cx,
            |window, cx| {
                window.resize(extent);
                cx.new(|cx| Controls::new(appearance.region(Some(density)), cx))
            },
        )
        .expect("open controls example");
        Runner::new("controls", "controls")
            .allow_clicks([
                "pin".into(),
                (ElementId::from("layout"), "list").into(),
                (ElementId::from("layout"), "legacy").into(),
                (ElementId::from("layout"), "grid").into(),
            ])
            .allow_slider_adjustments([
                "zoom".into(),
                "range".into(),
                (ElementId::from("range"), "start").into(),
                "locked".into(),
            ])
            .with_details(move |_, _, _| serde_json::json!({ "density": density.key() }))
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::{
        automation::{Action, Automation, Error, SliderAdjustment},
        gpui::{
            self, Bounds, HeadlessAppContext, Hsla, point,
            test::{TestQueryExt as _, TestWindowExt as _},
        },
    };
    use std::sync::Arc;

    #[test]
    fn synced_controls_use_reddb_geometry_and_native_actions_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(520.), px(620.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| cx.new(|cx| Controls::new(appearance, cx)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            for scheme in Scheme::ALL {
                for (density, thumb_size) in Density::ALL.into_iter().zip([12., 16., 16., 20.]) {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.appearance = view.appearance.region(Some(density));
                        view.pinned = false;
                        view.layout = "list".into();
                        view.zoom
                            .update(cx, |state, cx| state.set_value(40., window, cx));
                        cx.notify();
                    });
                    let appearance = &view.read(cx).appearance;
                    let row = appearance.spatial().control_height_md();
                    let pressed_fill = appearance.palette().selected.gpui();
                    let accent = appearance.palette().primary.gpui();
                    let ink = appearance.palette().ink.gpui();
                    let mut agent = Automation::new(window, "controls")
                        .allow_slider_adjustments(["zoom".into(), "locked".into()]);
                    let snapshot = agent.observe(window, cx).unwrap();
                    let pin = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "pin")
                        .unwrap();
                    let zoom = snapshot
                        .controls
                        .iter()
                        .find(|item| item.label.as_deref() == Some("Zoom"))
                        .unwrap();
                    assert_eq!(pin.height, row.as_f32());
                    assert_eq!(pin.checked, Some(false));
                    assert_eq!(zoom.value.as_deref(), Some("40"));
                    assert_eq!((zoom.width, zoom.height), (thumb_size, thumb_size));
                    assert!(zoom.can_adjust);
                    assert!(
                        !snapshot
                            .controls
                            .iter()
                            .find(|item| item.id == "locked")
                            .unwrap()
                            .can_adjust
                    );
                    assert!(snapshot.controls.iter().any(|item| item.id == "range-start"
                        && item.label.as_deref() == Some("Limite inferior")));
                    assert!(
                        snapshot
                            .controls
                            .iter()
                            .any(|item| item.id == "layout-legacy" && item.disabled == Some(true))
                    );
                    agent.act(Action::Click(pin.target), window, cx).unwrap();
                    assert_eq!(
                        agent.act(
                            Action::AdjustSlider {
                                target: zoom.target,
                                direction: SliderAdjustment::Increase
                            },
                            window,
                            cx
                        ),
                        Err(Error::StaleObservation)
                    );
                    assert_eq!(window.find("pin").checked(), Some(true));
                    let option = |key: &'static str| (ElementId::from("appearance"), key);
                    for choice in Scheme::ALL {
                        assert_eq!(window.find(option(choice.key())).checked(), Some(choice == scheme));
                    }
                    for choice in Density::ALL {
                        assert_eq!(window.find(option(choice.key())).checked(), Some(choice == density));
                    }
                    let quads = window.painted_quads();
                    let has_fill = |color: Hsla| {
                        quads
                            .iter()
                            .any(|quad| quad.background.as_solid() == Some(color))
                    };
                    assert!(has_fill(pressed_fill));
                    assert!(has_fill(accent));
                    assert!(
                        quads
                            .iter()
                            .any(|quad| quad.background.as_solid() == Some(ink)
                                && (quad.bounds.size.height.as_f32() / window.scale_factor() - 2.)
                                    .abs()
                                    < 0.5)
                    );
                    window.click((ElementId::from("layout"), "list"), cx);
                    window.press("right", cx);
                    assert_eq!(window.find_by_label("Grade").checked(), Some(true));
                    assert_eq!(window.find_by_label("Lista").checked(), Some(false));
                    window.press("home", cx);
                    assert_eq!(window.find_by_label("Lista").checked(), Some(true));
                    let snapshot = agent.observe(window, cx).unwrap();
                    let zoom = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "zoom")
                        .unwrap();
                    agent
                        .act(
                            Action::AdjustSlider {
                                target: zoom.target,
                                direction: SliderAdjustment::Increase,
                            },
                            window,
                            cx,
                        )
                        .unwrap();
                    assert_eq!(window.find("zoom").value(), Some("45"));

                    view.update(cx, |view, cx| {
                        view.range
                            .update(cx, |state, cx| state.set_value((50., 50.), window, cx));
                    });
                    let mut range_agent = Automation::new(window, "controls")
                        .allow_slider_adjustments([(ElementId::from("range"), "start").into()]);
                    let snapshot = range_agent.observe(window, cx).unwrap();
                    let start = snapshot
                        .controls
                        .iter()
                        .find(|item| item.id == "range-start")
                        .unwrap();
                    range_agent
                        .act(
                            Action::AdjustSlider {
                                target: start.target,
                                direction: SliderAdjustment::Decrease,
                            },
                            window,
                            cx,
                        )
                        .unwrap();
                    assert_eq!(
                        window.find((ElementId::from("range"), "start")).value(),
                        Some("45")
                    );
                    assert_eq!(window.find("range").value(), Some("50"));
                }
            }

            // Each axis has its own keyboard group and retains the other's selection.
            let option = |key: &'static str| (ElementId::from("appearance"), key);
            window.click(option("light"), cx);
            window.render_frame(cx);
            assert_eq!(view.read(cx).appearance.scheme(), Scheme::Light);
            assert_eq!(view.read(cx).appearance.density(), Density::Spacious);
            window.press("right", cx);
            window.render_frame(cx);
            assert_eq!(window.find(option("dark")).checked(), Some(true));
            window.click(option("compact"), cx);
            window.render_frame(cx);
            assert_eq!(view.read(cx).appearance.density(), Density::Compact);
            window.press("end", cx);
            window.render_frame(cx);
            assert_eq!(window.find(option("spacious")).checked(), Some(true));
            assert_eq!(view.read(cx).appearance.scheme(), Scheme::Dark);
        })
        .unwrap();
    }
}
