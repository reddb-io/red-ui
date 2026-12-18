use gpui_kit::component::{
    ActiveTheme as _,
    resizable::{resize_handle, resize_handle_appearance},
};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    App, AppContext, Axis, Context, Div, ElementId, Entity, FocusHandle, InteractiveElement,
    IntoElement, MouseButton, ParentElement, Pixels, Point, Render, Role, SharedString, Stateful,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, accesskit::Orientation, div, px,
};
use std::ops::RangeInclusive;
use std::rc::Rc;
use std::sync::Arc;

struct SplitDrag(ElementId);

struct InvisibleDrag;

impl Render for InvisibleDrag {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
    }
}

/// Two panes with a controlled divider. The caller stores the first pane's extent
/// and supplies limits appropriate to its current viewport.
pub struct SplitView {
    id: ElementId,
    label: SharedString,
    axis: Axis,
    extent: Pixels,
    limits: RangeInclusive<Pixels>,
    focus: FocusHandle,
    reset_extent: Option<Pixels>,
}

impl SplitView {
    /// `Axis::Horizontal` places the panes side by side.
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        axis: Axis,
        extent: Pixels,
        limits: RangeInclusive<Pixels>,
        focus: FocusHandle,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            axis,
            extent,
            limits,
            focus,
            reset_extent: None,
        }
    }

    /// Let Enter, Space or a double-click restore the original pane size.
    pub fn reset_extent(mut self, extent: Pixels) -> Self {
        self.reset_extent = Some(extent);
        self
    }

    /// Renders two persistent `Entity` panes automatically wrapped in
    /// [`super::cached_view`] Blink-style containment under `gpui-fast`.
    pub fn render_views<A: Render + 'static, B: Render + 'static>(
        self,
        first: Entity<A>,
        second: Entity<B>,
        on_resize: impl Fn(Pixels, &mut Window, &mut App) + 'static,
    ) -> Stateful<Div> {
        self.render(
            super::cached_view(first),
            super::cached_view(second),
            on_resize,
        )
    }

    /// Renders the panes. Dragging or using arrows, Home or End reports a
    /// clamped extent through `on_resize`.
    pub fn render(
        self,
        first: impl IntoElement,
        second: impl IntoElement,
        on_resize: impl Fn(Pixels, &mut Window, &mut App) + 'static,
    ) -> Stateful<Div> {
        let min = *self.limits.start();
        let max = (*self.limits.end()).max(min);
        let extent = self.extent.clamp(min, max);
        let horizontal = self.axis == Axis::Horizontal;
        let position = move |point: Point<Pixels>| if horizontal { point.x } else { point.y };
        let id = self.id.clone();
        let resize = Rc::new(move |target: Pixels, window: &mut Window, cx: &mut App| {
            let target = target.clamp(min, max).round();
            if target != extent {
                on_resize(target, window, cx);
            }
        });
        let on_drag = resize.clone();
        let reset = self.reset_extent;
        let on_reset = resize.clone();
        let step = px(8.);
        let click_focus = self.focus.clone();
        let paint_focus = self.focus.clone();
        let default_appearance = resize_handle_appearance();
        let handle = resize_handle::<SplitDrag, InvisibleDrag>("drag-handle", self.axis)
            .with_appearance(Rc::new(move |handle, window, cx| {
                if paint_focus.is_focused(window) {
                    let line = div().bg(cx.theme().ring).flex_none();
                    let line = if horizontal {
                        line.w(px(2.)).h_full()
                    } else {
                        line.h(px(2.)).w_full()
                    };
                    Some(line.into_any_element())
                } else {
                    default_appearance(handle, window, cx)
                }
            }))
            .on_mouse_down(MouseButton::Left, move |event, window, cx| {
                click_focus.focus(window, cx);
                if let Some(size) = reset.filter(|_| event.click_count == 2) {
                    on_reset(size, window, cx);
                }
            })
            .on_drag(SplitDrag(self.id.clone()), |_, _, _, cx| {
                cx.new(|_| InvisibleDrag)
            })
            .on_drag_move::<SplitDrag>(move |event, window, cx| {
                if event.drag(cx).0 == id {
                    let delta = position(event.event.position) - position(event.bounds.center());
                    on_drag(extent + delta, window, cx);
                }
            });
        let divider = div()
            .id(Self::divider_id(self.id.clone()))
            .relative()
            .flex_none()
            .test_support()
            .role(Role::Splitter)
            .aria_label(self.label)
            .aria_orientation(if horizontal {
                Orientation::Vertical
            } else {
                Orientation::Horizontal
            })
            .aria_min_numeric_value(f64::from(min.as_f32()))
            .aria_max_numeric_value(f64::from(max.as_f32()))
            .aria_numeric_value(f64::from(extent.as_f32()))
            .aria_numeric_value_step(f64::from(step.as_f32()))
            .track_focus(&self.focus.clone().tab_index(0).tab_stop(true))
            .on_key_down(move |event, window, cx| {
                let target = match (horizontal, event.keystroke.key.as_str()) {
                    (true, "left") | (false, "up") => extent - step,
                    (true, "right") | (false, "down") => extent + step,
                    (_, "enter" | "space") => match reset {
                        Some(size) => size,
                        None => return,
                    },
                    (_, "home") => min,
                    (_, "end") => max,
                    _ => return,
                };
                cx.stop_propagation();
                resize(target, window, cx);
            })
            .map(|divider| {
                if horizontal {
                    divider.w(px(1.)).h_full()
                } else {
                    divider.h(px(1.)).w_full()
                }
            })
            .child(handle);
        let pane = || {
            div()
                .min_h_0()
                .min_w_0()
                .flex()
                .flex_col()
                .overflow_hidden()
        };
        div()
            .id(self.id)
            .size_full()
            .min_w_0()
            .min_h_0()
            .flex()
            .when(!horizontal, |split| split.flex_col())
            .child(
                pane()
                    .flex_none()
                    .map(|pane| {
                        if horizontal {
                            pane.w(extent)
                        } else {
                            pane.h(extent)
                        }
                    })
                    .child(first),
            )
            .child(divider)
            .child(pane().flex_1().child(second))
    }

    pub fn divider_id(id: impl Into<ElementId>) -> ElementId {
        ElementId::NamedChild(Arc::new(id.into()), "divider".into())
    }
}
