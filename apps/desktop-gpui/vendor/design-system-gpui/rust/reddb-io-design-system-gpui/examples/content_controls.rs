use reddb_design_system_gpui::{
    automation::Runner,
    base::{
        Appearance, Avatar, AvatarSize, ButtonStyle, Density, Kbd, LoadingIndicator, Scheme,
        ScrollArea, ScrollAreaOrientation, ScrollAreaVariant, Skeleton, SkeletonShape,
    },
    gpui::{
        App, AppContext as _, Context, ImageCacheError, InteractiveElement as _, IntoElement,
        Keystroke, ParentElement as _, Render, RenderImage, Styled as _, TestSupportExt as _,
        Window, WindowBounds, WindowOptions, div, open_window, px, size,
    },
};
use std::sync::Arc;

struct Profile {
    appearance: Appearance,
    selected: Option<usize>,
}

impl Render for Profile {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let appearance = &self.appearance;
        appearance.canvas().size_full().child(
            div()
                .id("profile")
                .test_support()
                .flex()
                .flex_col()
                .gap(appearance.spatial().gap_md())
                .child(
                    div()
                        .flex()
                        .items_center()
                        .gap(appearance.spatial().gap_md())
                        .child(Avatar::new(appearance, "avatar", "Ana Costa", "AC"))
                        .child(
                            Avatar::new(appearance, "avatar-lg", "Bruno Reis", "BR")
                                .size(AvatarSize::Large),
                        )
                        .child(
                            Avatar::new(appearance, "avatar-unavailable", "Carla Lima", "CL")
                                .source(failed_portrait),
                        ),
                )
                .child(
                    div()
                        .w(px(260.))
                        .child(
                            div()
                                .flex()
                                .items_center()
                                .justify_between()
                                .child(LoadingIndicator::new(
                                    appearance,
                                    "loading",
                                    "Carregando perfil",
                                ))
                                .child(
                                    Kbd::new(
                                        appearance,
                                        "shortcut",
                                        Keystroke::parse("ctrl-k").unwrap(),
                                    )
                                    .label("Control+K"),
                                )
                                .child(
                                    LoadingIndicator::new(appearance, "sync", "Sincronizando")
                                        .label_hidden(true),
                                ),
                        )
                        .child(Skeleton::new(appearance, "loading-line"))
                        .child(
                            Skeleton::new(appearance, "loading-block")
                                .shape(SkeletonShape::Rectangle)
                                .animated(false),
                        )
                        .child(
                            Skeleton::new(appearance, "loading-circle")
                                .shape(SkeletonShape::Circle),
                        ),
                )
                .child(
                    ScrollArea::new(
                        appearance,
                        "activity",
                        "Atividade da conta",
                        size(px(260.), px(104.)),
                    )
                    .children((0..12).map(|index| {
                        appearance
                            .button(
                                ("activity-row", index),
                                format!("Evento {}", index + 1),
                                ButtonStyle::Outline,
                                None,
                            )
                            .flex_shrink_0()
                            .on_click(cx.listener(move |view, _, _, cx| {
                                view.selected = Some(index + 1);
                                cx.notify();
                            }))
                    })),
                )
                .child(
                    ScrollArea::new(appearance, "tags", "Etiquetas", size(px(260.), px(64.)))
                        .orientation(ScrollAreaOrientation::Horizontal)
                        .variant(ScrollAreaVariant::Plain)
                        .child(
                            div().w(px(520.)).flex_shrink_0().child(
                                div()
                                    .id("tag-start")
                                    .test_support()
                                    .child("Etiquetas da conta"),
                            ),
                        ),
                )
                .child(
                    ScrollArea::new(appearance, "matrix", "Visão geral", size(px(260.), px(75.)))
                        .orientation(ScrollAreaOrientation::Both)
                        .child(
                            div().w(px(520.)).h(px(150.)).flex_shrink_0().child(
                                div()
                                    .id("matrix-start")
                                    .test_support()
                                    .child("Histórico da conta"),
                            ),
                        ),
                ),
        )
    }
}

fn failed_portrait(
    _: &mut Window,
    _: &mut App,
) -> Option<Result<Arc<RenderImage>, ImageCacheError>> {
    Some(Err(ImageCacheError::Asset(
        "fixture portrait unavailable".into(),
    )))
}

fn main() -> std::process::ExitCode {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    let appearance = match args.as_slice() {
        [flag, surface, scheme, density] if flag == "--agent" && surface == "profile" => {
            Scheme::ALL
                .into_iter()
                .find(|item| item.key() == scheme)
                .zip(Density::ALL.into_iter().find(|item| item.key() == density))
        }
        _ => None,
    };
    let Some((scheme, density)) = appearance else {
        eprintln!("usage: content_controls --agent profile <light|dark> <density>");
        return std::process::ExitCode::from(2);
    };
    reddb_design_system_gpui::run(scheme, move |cx, appearance| {
        let extent = size(px(480.), px(520.));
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
                cx.new(|_| Profile {
                    appearance: appearance.region(Some(density)),
                    selected: None,
                })
            },
        )
        .expect("open content controls");
        Runner::new("profile", "profile")
            .allow_clicks([("activity-row", 0_usize).into()])
            .with_details(move |_, _, cx| {
                serde_json::json!({ "density": density.key(), "event": view.read(cx).selected })
            })
            .serve(handle, &appearance, cx);
    });
    std::process::ExitCode::SUCCESS
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        self, Bounds, ElementId, HeadlessAppContext, Role, component::ActiveTheme as _, point,
        test::TestWindowExt as _,
    };

    #[test]
    fn synced_content_has_accessible_names_and_scrolls_in_every_appearance() {
        let text = gpui::platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(480.), px(520.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Profile {
                        appearance,
                        selected: None,
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            for scheme in Scheme::ALL {
                for density in Density::ALL {
                    cx.set_reduce_motion(scheme == Scheme::Dark);
                    view.update(cx, |view, cx| {
                        view.appearance.set_scheme(scheme, cx);
                        view.appearance = view.appearance.region(Some(density));
                        cx.notify();
                    });
                    window.render_frame(cx);
                    assert_eq!(window.find("avatar").label(), Some("Ana Costa"));
                    assert_eq!(window.find("avatar").role(), Some(Role::Image));
                    assert_eq!(
                        window.find("avatar-unavailable").label(),
                        Some("Carla Lima")
                    );
                    assert!(
                        window
                            .within("avatar-unavailable")
                            .find("fallback")
                            .visible()
                    );
                    assert_eq!(
                        window.find("avatar").bounds().size.height,
                        view.read(cx).appearance.spatial().control_height_md()
                    );
                    let large = window.find("avatar-lg").bounds().size.height;
                    assert!(large > window.find("avatar").bounds().size.height);
                    assert_eq!(window.find("loading").label(), Some("Carregando perfil"));
                    assert_eq!(window.find("loading").role(), Some(Role::Status));
                    let shortcut = window.find("shortcut");
                    assert_eq!(shortcut.role(), Some(Role::Label));
                    assert_eq!(shortcut.label(), Some("Control+K"));
                    assert_eq!(shortcut.bounds().size.height, px(20.));
                    let sync = window.find("sync");
                    assert_eq!(sync.label(), Some("Sincronizando"));
                    let expected = match density {
                        Density::Tiny => 12.,
                        Density::Compact | Density::Comfortable => 16.,
                        Density::Spacious => 20.,
                    };
                    assert_eq!(sync.bounds().size, size(px(expected), px(expected)));
                    assert_eq!(window.find("loading-block").bounds().size.height, large);
                    assert_eq!(
                        window.find("loading-circle").bounds().size,
                        size(px(48.), px(48.))
                    );
                    let surface = cx.theme().muted;
                    assert!(window.painted_quads().iter().any(|quad| {
                        quad.background.as_solid() == Some(surface)
                            && quad.bounds.size.width.0 > 100.
                    }));

                    for (region, child, key, horizontal) in [
                        (
                            "activity",
                            ElementId::from(("activity-row", 0_usize)),
                            "down",
                            false,
                        ),
                        ("tags", "tag-start".into(), "right", true),
                        ("matrix", "matrix-start".into(), "right", true),
                        ("matrix", "matrix-start".into(), "down", false),
                    ] {
                        assert_eq!(window.find(region).role(), Some(Role::Region));
                        window.click_at(region, point(px(0.5), px(10.)), cx);
                        assert_eq!(window.find(region).focused(), Some(true));
                        window.press("home", cx);
                        window.render_frame(cx);
                        let start = window.find(child.clone()).bounds().origin;
                        window.press(key, cx);
                        window.render_frame(cx);
                        let next = window.find(child).bounds().origin;
                        if horizontal {
                            assert!(next.x < start.x, "{region} {scheme:?} {density:?}");
                            assert_eq!(next.y, start.y);
                        } else {
                            assert!(next.y < start.y, "{region} {scheme:?} {density:?}");
                            assert_eq!(next.x, start.x);
                        }
                    }
                }
            }
        })
        .unwrap();
    }
}
