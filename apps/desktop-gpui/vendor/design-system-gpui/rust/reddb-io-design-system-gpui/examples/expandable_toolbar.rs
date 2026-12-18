//! Run with cargo run --example expandable_toolbar in a synced Base Kit.
use reddb_design_system_gpui::{
    base::{
        Align, Appearance, ControlSize, Density, ExpandableToolbar, IconName, Navbar, Placement,
        Popover, Scheme, TextRole, ToggleGroup, ToggleOption, ToolbarAction, ToolbarDirection,
        ToolbarMode, ToolbarRadius,
    },
    gpui::{
        AppContext as _, Context, IntoElement, ParentElement as _, Render, Styled as _, Window,
        WindowAppearance, WindowOptions, div, open_window, px,
    },
    run,
};

struct Editor {
    appearance: Appearance,
    preferred: Option<Scheme>,
    preview: bool,
    revision: usize,
}

fn system(window: &Window) -> Scheme {
    match window.appearance() {
        WindowAppearance::Dark | WindowAppearance::VibrantDark => Scheme::Dark,
        _ => Scheme::Light,
    }
}

impl Render for Editor {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let selected = self.preferred.map_or("system", |s| s.key());
        let theme_host = cx.weak_entity();
        let density_host = cx.weak_entity();
        let controls = a.clone();
        let preferences = Popover::new(
            a,
            "preferences",
            "Preferências rápidas",
            "Preferências rápidas",
        )
        .trigger_icon(
            reddb_design_system_gpui::gpui::component::Icon::default()
                .path("reddb/icons/sliders-horizontal.svg"),
        )
        .placement(Placement::Bottom, Align::End)
        .content(move |_, _, _| {
            let theme = ToggleGroup::new(
                &controls,
                "theme",
                "Tema",
                [
                    ToggleOption::new("system", "Sistema"),
                    ToggleOption::new("light", "Claro"),
                    ToggleOption::new("dark", "Escuro"),
                ],
            )
            .columns(3)
            .value(selected)
            .size(ControlSize::Sm)
            .on_change(move |key, window, cx| {
                let _ = theme_host.update(cx, |view, cx| {
                    view.preferred = Scheme::ALL.into_iter().find(|s| s.key() == key.as_ref());
                    view.appearance
                        .set_scheme(view.preferred.unwrap_or_else(|| system(window)), cx);
                    cx.notify();
                });
            });
            let density = ToggleGroup::new(
                &controls,
                "density",
                "Densidade",
                Density::ALL.map(|d| ToggleOption::new(d.key(), d.label())),
            )
            .columns(2)
            .value(controls.density().key())
            .size(ControlSize::Sm)
            .on_change(move |key, _, cx| {
                let _ = density_host.update(cx, |view, cx| {
                    let choice = Density::ALL.into_iter().find(|d| d.key() == key.as_ref());
                    view.appearance = view.appearance.region(choice);
                    cx.notify();
                });
            });
            div()
                .flex()
                .flex_col()
                .gap(controls.spatial().gap_sm())
                .child(theme)
                .child(density)
        });
        let toolbar = |id, mode| {
            ExpandableToolbar::new(
                a,
                id,
                "Ações do arquivo",
                vec![
                    ToolbarAction::new(
                        "preview",
                        "Prévia",
                        IconName::Code.render(px(16.)),
                        cx.listener(|view, _, _, cx| {
                            view.preview = !view.preview;
                            cx.notify();
                        }),
                    )
                    .pressed(self.preview),
                    ToolbarAction::new(
                        "run",
                        "Executar",
                        IconName::Play.render(px(16.)),
                        cx.listener(|view, _, _, cx| {
                            view.revision += 1;
                            cx.notify();
                        }),
                    )
                    .group("query"),
                    ToolbarAction::new(
                        "clear",
                        "Limpar",
                        reddb_design_system_gpui::gpui::component::Icon::default()
                            .path("reddb/icons/trash.svg"),
                        cx.listener(|view, _, _, cx| {
                            view.revision = 0;
                            cx.notify();
                        }),
                    )
                    .group("query")
                    .disabled(self.revision == 0),
                ],
            )
            .mode(mode)
            .radius(match mode {
                ToolbarMode::Overlay => ToolbarRadius::Pill,
                ToolbarMode::Push => ToolbarRadius::Square,
            })
            .direction(ToolbarDirection::Left)
            .visible_actions(1)
            .pin_label("Fixar ações")
            .collapse_label("Recolher ações")
        };
        let row = |label: &'static str, mode| {
            div()
                .flex()
                .w_full()
                .items_center()
                .justify_end()
                .gap(a.small_gap())
                .child(a.text(TextRole::Body).child(label))
                .child(toolbar(label, mode))
        };
        a.canvas()
            .flex()
            .flex_col()
            .gap(a.spatial().gap_lg())
            .p(a.spatial().inset_lg())
            .child(
                Navbar::new(a, "navbar", "Editor")
                    .leading("Redcode")
                    .actions(preferences),
            )
            .child(row("Overlay", ToolbarMode::Overlay))
            .child(row("Push", ToolbarMode::Push))
            .child(a.text(TextRole::Body).child(format!(
                "{} · Execuções {}",
                if self.preview {
                    "SELECT * FROM events"
                } else {
                    "events.sql"
                },
                self.revision
            )))
    }
}

fn main() {
    run(Scheme::Light, |cx, appearance| {
        open_window(WindowOptions::default(), cx, |window, cx| {
            appearance.set_scheme(system(window), cx);
            let view = cx.new(|_| Editor {
                appearance,
                preferred: None,
                preview: false,
                revision: 0,
            });
            let weak = view.downgrade();
            window
                .observe_window_appearance(move |window, cx| {
                    let _ = weak.update(cx, |editor, cx| {
                        if editor.preferred.is_none() {
                            editor.appearance.set_scheme(system(window), cx);
                            cx.notify();
                        }
                    });
                })
                .detach();
            view
        })
        .expect("open the toolbar example");
        cx.activate(true);
    });
}

#[cfg(all(test, feature = "test-support"))]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{
        Bounds, ElementId, HeadlessAppContext, WindowBounds, platform, point, size,
        test::TestWindowExt as _,
    };
    use std::sync::Arc;

    #[test]
    fn preferences_update_theme_and_density_without_closing_or_losing_the_preview() {
        let text = platform::current_platform(true).text_system();
        let mut app =
            HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light)
                .with_motion(reddb_design_system_gpui::MotionLevel::Calm);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(1000.), px(740.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Editor {
                        appearance,
                        preferred: None,
                        preview: true,
                        revision: 2,
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            window.click((ElementId::from("preferences"), "trigger"), cx);
            window.render_frame(cx);
            for scheme in Scheme::ALL {
                window.click((ElementId::from("theme"), scheme.key()), cx);
                window.render_frame(cx);
                assert_eq!(view.read(cx).preferred, Some(scheme));
                assert_eq!(view.read(cx).appearance.scheme(), scheme);
            }
            window.click((ElementId::from("theme"), "system"), cx);
            window.render_frame(cx);
            assert_eq!(view.read(cx).preferred, None);
            assert_eq!(view.read(cx).appearance.scheme(), system(window));
            for density in Density::ALL {
                window.click((ElementId::from("density"), density.key()), cx);
                window.render_frame(cx);
                assert_eq!(view.read(cx).appearance.density(), density);
            }
            assert!(view.read(cx).preview);
            assert_eq!(view.read(cx).revision, 2);
            window.press("escape", cx);
            window.render_frame(cx);
            assert!(
                window
                    .try_find((ElementId::from("preferences"), "panel"))
                    .is_none()
            );
        })
        .unwrap();
    }
}
