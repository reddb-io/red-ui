use crate::Appearance;
use gpui::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, KeyDownEvent, ParentElement,
    Pixels, RenderOnce, Role, ScrollHandle, SharedString, Size, StatefulInteractiveElement as _,
    Styled as _, TestSupportExt as _, Window,
    base::{LayoutDirection, Scrollbar, ScrollbarAxis, ScrollbarPlacement},
    div, px, transparent_black,
};
use gpui_kit as gpui;

/// The directions in which the viewport allows scrolling.
#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum ScrollAreaOrientation {
    #[default]
    Vertical,
    Horizontal,
    Both,
}

/// Surface treatment of the scroll viewport.
#[derive(Clone, Copy, Default)]
pub enum ScrollAreaVariant {
    #[default]
    Outline,
    Plain,
}

/// A named, keyboard-focusable native viewport with RedDB scrollbars.
#[derive(IntoElement)]
pub struct ScrollArea {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    viewport: Size<Pixels>,
    orientation: ScrollAreaOrientation,
    variant: ScrollAreaVariant,
    children: crate::Children,
}

impl ScrollArea {
    /// Creates a vertical viewport of the given size. Children scroll in source order.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        viewport: Size<Pixels>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            viewport,
            orientation: ScrollAreaOrientation::default(),
            variant: ScrollAreaVariant::default(),
            children: crate::Children::new(),
        }
    }

    /// Sets the axes that can overflow and scroll.
    pub fn orientation(mut self, orientation: ScrollAreaOrientation) -> Self {
        self.orientation = orientation;
        self
    }

    /// Selects a framed standalone viewport or a plain embedded viewport.
    pub fn variant(mut self, variant: ScrollAreaVariant) -> Self {
        self.variant = variant;
        self
    }
}

impl ParentElement for ScrollArea {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for ScrollArea {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let (scroll, focus) = window
            .use_keyed_state((self.id.clone(), "state"), cx, |_, cx| {
                (ScrollHandle::new(), cx.focus_handle().tab_stop(true))
            })
            .read(cx)
            .clone();
        let keyboard_scroll = scroll.clone();
        let orientation = self.orientation;
        let line = appearance.spatial().control_height_md();
        let palette = appearance.palette();
        let focus_color = appearance.workspace_colors().focus.gpui();
        let muted_surface = appearance
            .system
            .tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui();
        let mut viewport = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Region)
            .aria_label(self.label)
            .track_focus(&focus)
            .tab_stop(true)
            .relative()
            .w(self.viewport.width)
            .h(self.viewport.height)
            .flex_shrink_0()
            .border_1()
            .focus_visible(move |style| style.border_color(focus_color))
            .on_key_down(move |event, window, cx| {
                if focus.is_focused(window)
                    && scroll_key(&keyboard_scroll, orientation, line, event)
                {
                    cx.stop_propagation();
                    window.refresh();
                }
            });
        let inset = match self.variant {
            ScrollAreaVariant::Outline => {
                viewport = viewport
                    .rounded(appearance.radius())
                    .bg(palette.canvas.gpui())
                    .border_color(muted_surface);
                appearance.control_inset()
            }
            ScrollAreaVariant::Plain => {
                viewport = viewport.border_color(transparent_black());
                px(0.)
            }
        };
        let content = div().flex().flex_none().p(inset).children(self.children);
        let scrollable = div()
            .id((self.id.clone(), "viewport"))
            .size_full()
            .flex()
            .overflow_hidden()
            .track_scroll(&scroll);
        let (axis, scrollable, content) = match orientation {
            ScrollAreaOrientation::Vertical => (
                ScrollbarAxis::Vertical,
                scrollable.flex_col().overflow_y_scroll(),
                content.w_full().flex_col(),
            ),
            ScrollAreaOrientation::Horizontal => (
                ScrollbarAxis::Horizontal,
                scrollable.overflow_x_scroll(),
                content.h_full(),
            ),
            ScrollAreaOrientation::Both => (
                ScrollbarAxis::Both,
                scrollable.items_start().overflow_scroll(),
                content.min_size_full().flex_col(),
            ),
        };
        let placement = if LayoutDirection::global(cx).is_rtl() {
            ScrollbarPlacement::BottomLeft
        } else {
            ScrollbarPlacement::BottomRight
        };
        let thumb = palette.muted.gpui();
        let active = palette.ink.gpui();
        viewport.child(scrollable.child(content)).child(
            div().absolute().inset_0().child(
                Scrollbar::new(&scroll)
                    .id((self.id, "scrollbar"))
                    .axis(axis)
                    .placement(placement)
                    .styles(|style| {
                        style
                            .track_hover(|track| track.bg(muted_surface))
                            .thumb(|style| style.bg(thumb))
                            .thumb_hover(|style| style.bg(active))
                            .thumb_active(|style| style.bg(active))
                    }),
            ),
        )
    }
}

fn scroll_key(
    scroll: &ScrollHandle,
    orientation: ScrollAreaOrientation,
    line: Pixels,
    event: &KeyDownEvent,
) -> bool {
    let modifiers = event.keystroke.modifiers;
    if modifiers.control || modifiers.alt || modifiers.platform || modifiers.shift {
        return false;
    }
    let previous = scroll.offset();
    let mut next = previous;
    let limit = scroll.max_offset();
    let extent = scroll.bounds().size;
    let vertical = orientation != ScrollAreaOrientation::Horizontal;
    let horizontal = orientation != ScrollAreaOrientation::Vertical;
    let (offset, length, max) = if vertical {
        (&mut next.y, extent.height, limit.y)
    } else {
        (&mut next.x, extent.width, limit.x)
    };
    match event.keystroke.key.as_str() {
        "left" if horizontal => next.x += line,
        "right" if horizontal => next.x -= line,
        "up" if vertical => next.y += line,
        "down" if vertical => next.y -= line,
        "pageup" => *offset += length,
        "pagedown" => *offset -= length,
        "home" => *offset = px(0.),
        "end" => *offset = -max,
        _ => return false,
    }
    next.x = next.x.clamp(-limit.x, px(0.));
    next.y = next.y.clamp(-limit.y, px(0.));
    if next == previous {
        return false;
    }
    scroll.set_offset(next);
    true
}
