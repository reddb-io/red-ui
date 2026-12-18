use crate::Appearance;
use crate::{
    Scheme,
    app::{ActivityFeed, ProductList, TaskList},
    base::{Button, Card, CollectionFeedback, CollectionState},
};
use gpui_kit::test::TestQueryExt as _;
use gpui_kit::{
    AppContext as _, Bounds, ClickEvent, Context, HeadlessAppContext, IntoElement,
    ParentElement as _, Render, Styled as _, Window, WindowBounds, WindowOptions, open_window,
    platform, point, px, size, test::TestWindowExt as _,
};
use std::sync::Arc;

struct Dashboard {
    appearance: Appearance,
    state: CollectionState,
}

impl Render for Dashboard {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let retry = cx.listener(|view, _: &ClickEvent, _, cx| {
            view.state = CollectionState::Refreshing;
            cx.notify();
        });
        a.canvas()
            .size_full()
            .flex()
            .flex_col()
            .child(
                Card::new(a)
                    .id("panel")
                    .busy(true)
                    .busy_label("Saving")
                    .busy_label_hidden(true)
                    .header(Button::new(a, "header", "Options"))
                    .child(
                        TaskList::new(a)
                            .title("Tasks")
                            .collection(
                                CollectionFeedback::new("tasks", self.state.clone())
                                    .on_retry(retry)
                                    .refreshing_label("Updating"),
                            )
                            .child(Button::new(a, "job", "Open job")),
                    )
                    .footer(Button::new(a, "footer", "History")),
            )
            .child(
                ProductList::new(a)
                    .collection(CollectionFeedback::new("products", CollectionState::Empty))
                    .child(Button::new(a, "hidden", "Hidden")),
            )
            .child(
                ActivityFeed::new(a, vec![]).collection(
                    CollectionFeedback::new("feed", CollectionState::Refreshing)
                        .loading_label("Fetching activity")
                        .loading_rows(2),
                ),
            )
    }
}

#[test]
fn retry_keeps_card_controls_and_stale_tasks_while_the_other_lists_are_independent() {
    let text = platform::current_platform(true).text_system();
    let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(crate::Assets));
    let (handle, view) = app.update(|cx| {
        let appearance = Appearance::initialize(cx, Scheme::Light);
        open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(Bounds {
                    origin: point(px(0.), px(0.)),
                    size: size(px(800.), px(880.)),
                })),
                focus: false,
                show: false,
                ..Default::default()
            },
            cx,
            |_, cx| {
                cx.new(|_| Dashboard {
                    appearance,
                    state: CollectionState::Error("Offline".into()),
                })
            },
        )
        .unwrap()
    });
    app.update_window(handle, |_, window, cx| {
        window.render_frame(cx);
        assert!(window.try_find_by_label("Saving").is_some());
        assert!(window.try_find_by_label("Offline").is_some());
        assert!(window.try_find_by_label("Fetching activity").is_some());
        assert!(window.try_find("hidden").is_none());
        assert!(window.try_find("job").is_some());
        window.within("tasks").click("retry", cx);
        window.render_frame(cx);
        assert_eq!(view.read(cx).state, CollectionState::Refreshing);
        assert!(window.try_find_by_label("Updating").is_some());
        assert!(window.try_find("retry").is_none());
        for id in ["header", "job", "footer"] {
            assert!(window.try_find(id).is_some(), "{id} must stay visible");
        }
    })
    .unwrap();
}
