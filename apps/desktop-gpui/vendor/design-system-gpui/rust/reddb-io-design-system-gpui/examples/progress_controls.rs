use reddb_design_system_gpui::{
    base::{
        Appearance, Density, Divider, DividerOrientation, Progress, RadialProgress, Scheme, Tone,
    },
    gpui::{
        AppContext as _, Context, IntoElement, ParentElement as _, Render, Styled as _,
        TitlebarOptions, Window, WindowBounds, WindowOptions, div, open_window, px, size,
    },
    run,
};

struct Transfer {
    appearance: Appearance,
    density: Density,
}

impl Render for Transfer {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let appearance = self.appearance.region(Some(self.density));
        appearance
            .canvas()
            .size_full()
            .child(
                Progress::new(&appearance, "sending", "Enviando arquivos", Some(62.5))
                    .summary(true),
            )
            .child(Divider::new(&appearance, "details-divider"))
            .child(
                div()
                    .flex()
                    .child(
                        RadialProgress::new(&appearance, "indexing", "Índice pronto", Some(125.))
                            .tone(Tone::Success),
                    )
                    .child(
                        Divider::new(&appearance, "rings-divider")
                            .orientation(DividerOrientation::Vertical),
                    )
                    .child(
                        RadialProgress::new(&appearance, "validating", "Validando arquivos", None)
                            .tone(Tone::Info),
                    ),
            )
            .child(
                Progress::new(&appearance, "pending", "Aguardando conexão", Some(f32::NAN))
                    .summary(true),
            )
    }
}

fn main() {
    run(Scheme::Light, |cx, appearance| {
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::centered(None, size(px(480.), px(250.)), cx)),
                titlebar: Some(TitlebarOptions {
                    title: Some("RedDB · Progresso".into()),
                    ..Default::default()
                }),
                ..Default::default()
            },
            cx,
            |_, cx| {
                cx.new(|_| Transfer {
                    appearance,
                    density: Density::Comfortable,
                })
            },
        )
        .expect("open progress example");
        cx.activate(true);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        self, Bounds, HeadlessAppContext, Hsla, Role, component::ActiveTheme as _, point,
        test::TestWindowExt as _,
    };
    use std::sync::Arc;

    #[test]
    fn vendored_base_paints_and_names_progress_and_dividers_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(gpui::assets::Assets));
        let (handle, view) = app.update(|cx| {
            cx.set_reduce_motion(true);
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(480.), px(250.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Transfer {
                        appearance,
                        density: Density::Comfortable,
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            for scheme in Scheme::ALL {
                for (density, track, diameter, gutter) in [
                    (Density::Tiny, 4., 48., 2.),
                    (Density::Compact, 6., 56., 3.),
                    (Density::Comfortable, 8., 64., 4.),
                    (Density::Spacious, 12., 80., 8.),
                ] {
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.density = density;
                        cx.notify();
                    });
                    window.render_frame(cx);
                    for (id, label, value) in [
                        ("sending", "Enviando arquivos", Some("63%")),
                        ("indexing", "Índice pronto", Some("100%")),
                        ("validating", "Validando arquivos", None),
                        ("pending", "Aguardando conexão", None),
                    ] {
                        let item = window.find(id);
                        assert_eq!(item.role(), Some(Role::ProgressIndicator));
                        assert_eq!(item.label(), Some(label));
                        assert_eq!(item.value(), value);
                        if id == "indexing" || id == "validating" {
                            assert_eq!(item.bounds().size, size(px(diameter), px(diameter)));
                        }
                    }
                    let bar = window.find("sending").bounds();
                    let second = window.find("pending").bounds();
                    let horizontal = window.find("details-divider");
                    let vertical = window.find("rings-divider");
                    assert_eq!(horizontal.role(), Some(Role::Splitter));
                    assert_eq!(vertical.role(), Some(Role::Splitter));
                    assert_eq!(horizontal.bounds().size, size(bar.size.width, px(1.)));
                    assert_eq!(vertical.bounds().size, size(px(1.), px(diameter)));
                    assert_eq!(horizontal.bounds().top() - bar.bottom(), px(gutter));
                    assert_eq!(
                        vertical.bounds().left() - window.find("indexing").bounds().right(),
                        px(gutter)
                    );

                    let scale = window.scale_factor();
                    let quads = window.painted_quads();
                    let has_fill = |width, height, color: Hsla| {
                        let expected = size(width, height).scale(scale);
                        quads.iter().any(|quad| {
                            (quad.bounds.size.width.as_f32() - expected.width.as_f32()).abs() <= 0.5
                                && (quad.bounds.size.height.as_f32() - expected.height.as_f32())
                                    .abs()
                                    <= 0.5
                                && quad.background.as_solid() == Some(color)
                        })
                    };
                    assert!(has_fill(bar.size.width, px(track), cx.theme().muted));
                    assert!(has_fill(
                        bar.size.width * 0.625,
                        px(track),
                        cx.theme().foreground
                    ));
                    assert!(has_fill(
                        second.size.width / 3.,
                        px(track),
                        cx.theme().foreground
                    ));
                    assert!(has_fill(bar.size.width, px(1.), cx.theme().muted));
                }
            }
        })
        .unwrap();
    }
}
