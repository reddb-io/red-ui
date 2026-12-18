use super::{IconButton, roving::RovingFocus};
use crate::Appearance;
use gpui_kit::{
    App, Axis, ClickEvent, ElementId, InteractiveElement as _, IntoElement, ParentElement as _,
    Pixels, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window,
    base::ElementExt as _,
    component::{ActiveTheme as _, Icon},
    div,
    prelude::FluentBuilder as _,
    px,
};
use std::rc::Rc;

#[derive(Clone, Copy, Default, PartialEq, Eq, Debug)]
pub enum ToolbarDirection {
    #[default]
    Auto,
    Left,
    Right,
}

#[derive(Clone, Copy, Default, PartialEq, Eq, Debug)]
pub enum ToolbarMode {
    #[default]
    Overlay,
    Push,
}

/// Only the outer ends of the visible row are rounded.
#[derive(Clone, Copy, Default, PartialEq, Eq, Debug)]
pub enum ToolbarRadius {
    #[default]
    Theme,
    Square,
    Pill,
}

impl ToolbarRadius {
    fn resolve(self, theme: Pixels, extent: Pixels) -> Pixels {
        match self {
            Self::Theme => theme,
            Self::Square => px(0.),
            Self::Pill => extent * 0.5,
        }
    }
}

fn joined_radii(index: usize, last: usize, left: bool, radius: Pixels) -> (Pixels, Pixels) {
    let start = if index == 0 { radius } else { px(0.) };
    let end = if index == last { radius } else { px(0.) };
    if left { (end, start) } else { (start, end) }
}

type Handler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;
type PinChange = Rc<dyn Fn(bool, &mut Window, &mut App)>;

/// A named command. Use unique, stable IDs even when reordering commands.
pub struct ToolbarAction {
    id: SharedString,
    label: SharedString,
    icon: Icon,
    group: Option<SharedString>,
    tooltip: Option<SharedString>,
    pressed: bool,
    disabled: bool,
    run: Handler,
}

impl ToolbarAction {
    pub fn new(
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        icon: Icon,
        run: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            icon,
            group: None,
            tooltip: None,
            pressed: false,
            disabled: false,
            run: Rc::new(run),
        }
    }
    pub fn group(mut self, group: impl Into<SharedString>) -> Self {
        self.group = Some(group.into());
        self
    }
    pub fn tooltip(mut self, tip: impl Into<SharedString>) -> Self {
        self.tooltip = Some(tip.into());
        self
    }
    pub fn pressed(mut self, value: bool) -> Self {
        self.pressed = value;
        self
    }
    pub fn disabled(mut self, value: bool) -> Self {
        self.disabled = value;
        self
    }
}

#[derive(Default)]
struct ToolbarState {
    inside: bool,
    dismissed: bool,
    pinned: bool,
    left: bool,
}

impl ToolbarState {
    fn visible(&self, pinned: bool, focused: bool) -> bool {
        pinned || (!self.dismissed && (self.inside || focused))
    }
    fn hover(&mut self, inside: bool) {
        if inside != self.inside {
            self.dismissed = false;
        }
        self.inside = inside;
    }
    fn pin(&mut self, value: bool) {
        self.pinned = value;
        self.dismissed = !value;
    }
}

/// Anchor at the corresponding edge of a flex row. Auto uses the window midpoint.
/// Overlay reserves space only for persistent commands and the trigger.
#[derive(IntoElement)]
pub struct ExpandableToolbar {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    actions: Vec<ToolbarAction>,
    direction: ToolbarDirection,
    mode: ToolbarMode,
    radius: ToolbarRadius,
    visible_actions: usize,
    pinned: Option<bool>,
    changed: Option<PinChange>,
    trigger_icon: Icon,
    close_icon: Icon,
    pin_label: SharedString,
    collapse_label: SharedString,
}

impl ExpandableToolbar {
    pub fn new(
        a: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        actions: Vec<ToolbarAction>,
    ) -> Self {
        Self {
            appearance: a.clone(),
            id: id.into(),
            label: label.into(),
            actions,
            direction: ToolbarDirection::Auto,
            mode: ToolbarMode::Overlay,
            radius: ToolbarRadius::Theme,
            visible_actions: 0,
            pinned: None,
            changed: None,
            trigger_icon: Icon::default().path("reddb/icons/plus.svg"),
            close_icon: Icon::default().path("reddb/icons/x.svg"),
            pin_label: "Pin toolbar".into(),
            collapse_label: "Collapse toolbar".into(),
        }
    }
    pub fn direction(mut self, direction: ToolbarDirection) -> Self {
        self.direction = direction;
        self
    }
    pub fn mode(mut self, mode: ToolbarMode) -> Self {
        self.mode = mode;
        self
    }
    /// Set the outer corners for the collapsed and expanded states.
    pub fn radius(mut self, radius: ToolbarRadius) -> Self {
        self.radius = radius;
        self
    }
    pub fn visible_actions(mut self, count: usize) -> Self {
        self.visible_actions = count;
        self
    }
    pub fn pinned(mut self, value: bool) -> Self {
        self.pinned = Some(value);
        self
    }
    pub fn trigger_icon(mut self, icon: Icon) -> Self {
        self.trigger_icon = icon;
        self
    }
    pub fn close_icon(mut self, icon: Icon) -> Self {
        self.close_icon = icon;
        self
    }
    pub fn pin_label(mut self, label: impl Into<SharedString>) -> Self {
        self.pin_label = label.into();
        self
    }
    pub fn collapse_label(mut self, label: impl Into<SharedString>) -> Self {
        self.collapse_label = label.into();
        self
    }
    pub fn on_pinned_change(
        mut self,
        changed: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.changed = Some(Rc::new(changed));
        self
    }
}

impl RenderOnce for ExpandableToolbar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let extent = a.control_height(None).max(a.spatial().target_min());
        let state = window.use_keyed_state((self.id.clone(), "toolbar"), cx, |_, _| {
            ToolbarState::default()
        });
        let roving = window.use_keyed_state((self.id.clone(), "toolbar-focus"), cx, |_, _| {
            RovingFocus::default()
        });
        let trigger = roving.read(cx).ensure_target(None::<SharedString>, cx);
        let pinned = self.pinned.unwrap_or(state.read(cx).pinned);
        let left = match self.direction {
            ToolbarDirection::Auto => state.read(cx).left,
            ToolbarDirection::Left => true,
            ToolbarDirection::Right => false,
        };
        let count = self.visible_actions.min(self.actions.len());
        let has_extra = count < self.actions.len();
        let mut enabled = Vec::new();
        for (i, action) in self.actions.iter().enumerate() {
            if i == count {
                enabled.push(None);
            }
            if !action.disabled {
                enabled.push(Some(action.id.clone()));
            }
        }
        if left {
            enabled.reverse();
        }
        let focus = roving
            .read(cx)
            .prepare(enabled, has_extra.then_some(None), cx);
        let focused = focus.focused_id(window).is_some();
        if !focused && !state.read(cx).inside && state.read(cx).dismissed {
            state.update(cx, |s, _| s.dismissed = false);
        }
        let open = has_extra
            && state
                .read(cx)
                .visible(pinned, focused && window.last_input_was_keyboard());
        let progress = super::motion::transition_progress(
            self.id.clone(),
            open,
            a.motion_spec().slide_duration_ms,
            a,
            window,
            cx,
        );
        let radius = self.radius.resolve(a.radius(), extent);
        // The trigger occupies one slot between the persistent and revealed actions.
        let last = if open {
            self.actions.len()
        } else {
            (count + usize::from(has_extra)).saturating_sub(1)
        };
        let corners = |index| joined_radii(index, last, left, radius);
        let separators = |items: &[ToolbarAction]| {
            px(items
                .windows(2)
                .filter(|pair| pair[0].group != pair[1].group)
                .count() as f32)
        };
        let fixed_width =
            extent * (count + usize::from(has_extra)) as f32 + separators(&self.actions[..count]);
        let extra_width =
            extent * (self.actions.len() - count) as f32 + separators(&self.actions[count..]);
        let pin = {
            let state = state.clone();
            move |value: bool, window: &mut Window, cx: &mut App| {
                state.update(cx, |s, cx| {
                    s.pin(value);
                    cx.notify();
                });
                if let Some(change) = &self.changed {
                    change(value, window, cx);
                }
            }
        };
        let toggle = pin.clone();
        let mut row = div()
            .id((self.id.clone(), "commands"))
            .test_support()
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_none()
            .items_center()
            .rounded(radius)
            .bg(cx.theme().popover)
            .w(fixed_width + extra_width * progress)
            .overflow_hidden()
            .when(left, |el| el.flex_row_reverse())
            .on_hover({
                let state = state.clone();
                move |inside, window, cx| {
                    window.refresh();
                    state.update(cx, |s, cx| {
                        s.hover(*inside);
                        cx.notify();
                    })
                }
            });
        let mut trigger_button = Some(
            IconButton::new(
                a,
                (self.id.clone(), "trigger"),
                if pinned {
                    self.collapse_label
                } else {
                    self.pin_label
                },
                if pinned {
                    self.close_icon
                } else {
                    self.trigger_icon
                },
            )
            .joined(corners(count))
            .selected(pinned)
            .expanded(open)
            .managed_focus(&trigger, true)
            .on_click(move |_, window, cx| toggle(!pinned, window, cx)),
        );
        let mut previous = None;
        for (index, action) in self.actions.into_iter().enumerate() {
            if index == count {
                row = row.children(trigger_button.take());
                if !open && progress == 0. {
                    break;
                }
            } else if index > 0 && previous != action.group {
                row = row.child(
                    div()
                        .flex_none()
                        .w(px(1.))
                        .h(extent * 0.5)
                        .bg(a.palette().border.gpui()),
                );
            }
            previous = action.group;
            let tab = focus.target(Some(action.id.clone()));
            let mut button = IconButton::new(
                a,
                (self.id.clone(), action.id.to_string()),
                action.label,
                action.icon,
            )
            .joined(corners(index + usize::from(index >= count)))
            .disabled(action.disabled || (index >= count && !open))
            .selected(action.pressed)
            .on_click(move |event, window, cx| (action.run)(event, window, cx));
            if let Some(tip) = action.tooltip {
                button = button.tooltip(tip);
            }
            if let Some((handle, _)) = tab {
                button = button.managed_focus(handle, true);
            }
            row = row.child(button);
        }
        let overlay = self.mode == ToolbarMode::Overlay;
        div()
            .id(self.id)
            .relative()
            .flex()
            .flex_none()
            .h(extent)
            .when(overlay, |el| el.w(fixed_width))
            .when(self.direction == ToolbarDirection::Auto, |el| {
                el.on_prepaint(move |bounds, window, cx| {
                    let prefer_left = bounds.center().x >= window.viewport_size().width * 0.5;
                    if !open && progress == 0. && state.read(cx).left != prefer_left {
                        state.update(cx, |s, cx| {
                            s.left = prefer_left;
                            cx.notify();
                        });
                    }
                })
            })
            .on_key_down(move |event, window, cx| {
                if !open {
                    return;
                }
                if event.keystroke.key.as_str() == "escape" {
                    trigger.focus(window, cx);
                    pin(false, window, cx);
                    cx.stop_propagation();
                } else {
                    focus.move_focus(Axis::Horizontal, event, window, cx);
                }
            })
            .child(row.when(overlay, |el| {
                el.absolute()
                    .top_0()
                    .when(left, |el| el.right_0())
                    .when(!left, |el| el.left_0())
            }))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn only_the_visible_ends_are_rounded() {
        let theme = px(6.);
        for extent in [px(28.), px(34.), px(44.)] {
            let r = ToolbarRadius::Pill.resolve(theme, extent);
            let zero = px(0.);
            assert_eq!(r, extent * 0.5);
            assert_eq!(ToolbarRadius::Theme.resolve(theme, extent), theme);
            assert_eq!(ToolbarRadius::Square.resolve(theme, extent), zero);
            for left in [true, false] {
                assert_eq!(joined_radii(0, 0, left, r), (r, r));
                assert_eq!(
                    joined_radii(0, 3, left, r),
                    if left { (zero, r) } else { (r, zero) }
                );
                assert_eq!(joined_radii(1, 3, left, r), (zero, zero));
                assert_eq!(
                    joined_radii(3, 3, left, r),
                    if left { (r, zero) } else { (zero, r) }
                );
            }
        }
    }

    #[test]
    fn preview_pin_dismiss_and_reenter() {
        let mut state = ToolbarState::default();
        assert!(!state.visible(false, false));
        assert!(state.visible(false, true));
        state.hover(true);
        assert!(state.visible(false, false));
        state.pin(true);
        state.hover(false);
        assert!(state.visible(state.pinned, false));
        state.hover(true);
        state.pin(false);
        assert!(!state.visible(state.pinned, true));
        state.hover(false);
        state.hover(true);
        assert!(state.visible(false, false));
    }
}

#[cfg(all(test, feature = "test-support"))]
mod interaction {
    use super::*;
    use crate::{Density, Scheme};
    use gpui_kit::assets::IconName;
    use gpui_kit::{
        AppContext as _, Bounds, Context, HeadlessAppContext, Render, WindowBounds, WindowOptions,
        open_window, platform, point, size, test::TestWindowExt as _,
    };
    use std::sync::Arc;

    struct Host {
        appearance: Appearance,
        runs: usize,
        pins: Vec<bool>,
        left: bool,
        mode: ToolbarMode,
    }
    impl Render for Host {
        fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
            let toolbar = ExpandableToolbar::new(
                &self.appearance,
                "files",
                "File actions",
                vec![
                    ToolbarAction::new("primary", "Add", Icon::new(IconName::Plus), |_, _, _| {}),
                    ToolbarAction::new(
                        "disabled",
                        "Unavailable",
                        Icon::new(IconName::Minus),
                        |_, _, _| panic!("disabled"),
                    )
                    .disabled(true),
                    ToolbarAction::new(
                        "run",
                        "Run",
                        Icon::new(IconName::Plus),
                        cx.listener(|this, _, _, cx| {
                            this.runs += 1;
                            cx.notify();
                        }),
                    )
                    .group("query"),
                ],
            )
            .visible_actions(1)
            .mode(self.mode)
            .radius(if self.left {
                ToolbarRadius::Pill
            } else {
                ToolbarRadius::Square
            })
            .on_pinned_change({
                let view = cx.weak_entity();
                move |value, _, cx| {
                    let _ = view.update(cx, |this, cx| {
                        this.pins.push(value);
                        cx.notify();
                    });
                }
            });
            div()
                .flex()
                .flex_col()
                .size_full()
                .child(
                    div()
                        .flex()
                        .w_full()
                        .when(self.left, |el| el.justify_end())
                        .child(toolbar),
                )
                .child(div().id("away").test_support().size(px(40.)))
        }
    }

    #[test]
    fn actual_window_preserves_anchor_and_keyboard_focus() {
        let text = platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(crate::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance =
                Appearance::initialize(cx, Scheme::Light).with_motion(crate::MotionLevel::Calm);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(720.), px(220.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Host {
                        appearance,
                        runs: 0,
                        pins: vec![],
                        left: false,
                        mode: ToolbarMode::Overlay,
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            for (i, density) in Density::ALL.into_iter().enumerate() {
                view.update(cx, |view, cx| {
                    view.left = i % 2 == 1;
                    view.mode = if i < 2 {
                        ToolbarMode::Overlay
                    } else {
                        ToolbarMode::Push
                    };
                    view.appearance = view.appearance.region(Some(density));
                    cx.notify();
                });
                window.render_frame(cx);
                window.hover("away", cx);
                window.render_frame(cx);
                window.render_frame(cx);
                let anchor = window.find((ElementId::from("files"), "trigger")).bounds();
                assert!(
                    window
                        .try_find((ElementId::from("files"), "primary"))
                        .is_some()
                );
                assert!(window.try_find((ElementId::from("files"), "run")).is_none());
                window.hover((ElementId::from("files"), "trigger"), cx);
                window.render_frame(cx);
                assert_eq!(
                    window.find((ElementId::from("files"), "trigger")).bounds(),
                    anchor
                );
                window.render_frame(cx);
                let run = window.find((ElementId::from("files"), "run")).bounds();
                assert_eq!(run.origin.x < anchor.origin.x, i % 2 == 1);
                window.click((ElementId::from("files"), "trigger"), cx);
                window.render_frame(cx);
                window.hover("away", cx);
                window.render_frame(cx);
                assert!(window.try_find((ElementId::from("files"), "run")).is_some());
                window.press(if i % 2 == 1 { "left" } else { "right" }, cx);
                window.render_frame(cx);
                window.press("enter", cx);
                window.render_frame(cx);
                assert_eq!(view.read(cx).runs, i + 1);
                window.press("escape", cx);
                window.render_frame(cx);
                assert!(window.try_find((ElementId::from("files"), "run")).is_none());
                assert_eq!(&view.read(cx).pins[i * 2..], &[true, false]);
            }
        })
        .unwrap();
    }
}
