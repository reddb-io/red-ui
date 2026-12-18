use reddb_design_system_gpui::{
    Assets, MotionLevel,
    base::{
        Appearance, Blockquote, Callout, Density, Highlight, HighlightVariant, Prose, Scheme, Tone,
    },
    gpui::{
        self, AppContext as _, Bounds, Context, ElementId, HeadlessAppContext, IntoElement,
        ParentElement as _, Render, Role, Window, WindowBounds, WindowOptions, open_window, point,
        px, size, test::TestWindowExt as _,
    },
};
use std::sync::Arc;

struct Guide {
    appearance: Appearance,
}
impl Render for Guide {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        Prose::new(a)
            .child(
                Highlight::paragraph(a, "Região ")
                    .highlight("São Paulo")
                    .variant(HighlightVariant::Mark)
                    .plain(" · ")
                    .highlight("verifique o parque")
                    .variant(HighlightVariant::Strong)
                    .tone(Tone::Info)
                    .plain("."),
            )
            .child(
                Blockquote::new(a, "quote", "Use a separate database.")
                    .attribution("Sample review"),
            )
            .child(
                Callout::new(a, "tip", Blockquote::new(a, "inside", "Check the park."))
                    .tone(Tone::Success)
                    .collapsible(true),
            )
    }
}

#[test]
fn reader_can_expand_a_note_inside_prose_in_every_appearance() {
    let text = gpui::platform::current_platform(true).text_system();
    let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(Assets));
    let (handle, view) = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Light).with_motion(MotionLevel::Calm);
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(Bounds {
                    origin: point(px(0.), px(0.)),
                    size: size(px(420.), px(600.)),
                })),
                focus: false,
                show: false,
                ..Default::default()
            },
            cx,
            |_, cx| cx.new(|_| Guide { appearance }),
        )
        .unwrap()
    });
    app.update_window(handle, |_, window, cx| {
        for scheme in Scheme::ALL {
            for density in Density::ALL {
                view.update(cx, |view, cx| {
                    view.appearance.set_scheme(scheme, cx);
                    view.appearance = view.appearance.region(Some(density));
                    cx.notify();
                });
                window.render_frame(cx);
                let trigger: ElementId = (ElementId::from("tip"), "trigger").into();
                assert_eq!(window.find("quote").role(), Some(Role::Group));
                assert_eq!(window.find(trigger.clone()).expanded(), Some(false));
                assert!(window.try_find("inside").is_none());
                window.click(trigger.clone(), cx);
                assert_eq!(window.find(trigger.clone()).expanded(), Some(true));
                assert!(window.try_find("inside").is_some());
                window.click(trigger, cx);
                assert!(window.try_find("inside").is_none());
            }
        }
    })
    .unwrap();
}
