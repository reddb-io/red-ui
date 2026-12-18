use super::{Tone, feedback};
use crate::{Appearance, ControlSize, TextRole, TypeRole as _};
use gpui_kit::{
    App, ClickEvent, ElementId, FontWeight, Hsla, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled,
    TestSupportExt as _, Window,
    accesskit::Toggled,
    component::{Icon, Sizable, tooltip::Tooltip},
    div,
    prelude::FluentBuilder as _,
    px, transparent_black,
};
use std::rc::Rc;

/// Emphasis of a Base Button, matching Web `ButtonVariant`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum ButtonVariant {
    Primary,
    #[default]
    Secondary,
    Ghost,
}

#[inline]
pub(crate) fn resolve_button_colors(
    a: &Appearance,
    variant: ButtonVariant,
    tone: Tone,
    selected: bool,
) -> (Hsla, Hsla, Hsla, Hsla, Hsla, Hsla) {
    let p = a.palette();
    let transparent = transparent_black();
    match (variant, tone) {
        (ButtonVariant::Primary, Tone::Neutral) => {
            let bg = p.primary.gpui();
            let fg = p.on_primary.gpui();
            let hover_bg = p.primary_active.unwrap_or(p.primary).gpui();
            (bg, fg, bg, hover_bg, fg, hover_bg)
        }
        (ButtonVariant::Primary, tone) => {
            let c = feedback::colors(a, tone);
            let bg = c.fill.unwrap_or(c.foreground).gpui();
            let fg = c.on_fill
                .or_else(|| p.feedback.as_ref().map(|fb| fb.on_fill))
                .unwrap_or(p.on_primary)
                .gpui();
            let hover_bg = c.fill_active.unwrap_or(c.foreground).gpui();
            (bg, fg, bg, hover_bg, fg, hover_bg)
        }
        (ButtonVariant::Secondary, Tone::Neutral) => {
            let bg = if selected {
                p.selected.gpui()
            } else {
                transparent
            };
            let fg = p.ink.gpui();
            let border = a.workspace_colors().edge.gpui();
            (bg, fg, border, p.hover.gpui(), fg, fg)
        }
        (ButtonVariant::Secondary, tone) => {
            let c = feedback::colors(a, tone);
            let bg = if selected {
                c.surface.gpui()
            } else {
                transparent
            };
            let fg = c.foreground.gpui();
            (bg, fg, c.border.gpui(), c.surface.gpui(), fg, fg)
        }
        (ButtonVariant::Ghost, Tone::Neutral) => {
            let bg = if selected {
                p.selected.gpui()
            } else {
                transparent
            };
            let fg = if selected {
                p.ink.gpui()
            } else {
                p.muted.gpui()
            };
            (
                bg,
                fg,
                transparent,
                p.hover.gpui(),
                p.ink.gpui(),
                transparent,
            )
        }
        (ButtonVariant::Ghost, tone) => {
            let c = feedback::colors(a, tone);
            let bg = if selected {
                c.surface.gpui()
            } else {
                transparent
            };
            let fg = c.foreground.gpui();
            (bg, fg, transparent, c.surface.gpui(), fg, transparent)
        }
    }
}

/// First-class canonical Base Button matching Web `kits/base/src/button.variants.ts` 1:1.
/// Rendered natively on GPUI `div()` with zero `KitButton` wrapper overhead, inheriting
/// `ControlSize` from `Appearance` and Density spatial roles directly.
#[derive(IntoElement)]
pub struct Button {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    variant: ButtonVariant,
    tone: Tone,
    size: Option<ControlSize>,
    block: bool,
    disabled: bool,
    loading: bool,
    tooltip: Option<SharedString>,
    icon: Option<Icon>,
    on_click: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl Button {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            variant: ButtonVariant::Secondary,
            tone: Tone::Neutral,
            size: None,
            block: false,
            disabled: false,
            loading: false,
            tooltip: None,
            icon: None,
            on_click: None,
        }
    }

    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.variant = variant;
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn size(mut self, size: ControlSize) -> Self {
        self.size = Some(size);
        self
    }

    pub fn block(mut self, block: bool) -> Self {
        self.block = block;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Locks the button against duplicate clicks and renders the canonical loading indicator,
    /// matching Web `<Button loading={pending}>`.
    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }

    /// Attaches a hover/focus tooltip to the button.
    pub fn tooltip(mut self, tooltip: impl Into<SharedString>) -> Self {
        self.tooltip = Some(tooltip.into());
        self
    }

    pub fn icon(mut self, icon: Icon) -> Self {
        self.icon = Some(icon);
        self
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for Button {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let s = a.spatial();
        let height = a.control_height(self.size);
        let inset = a.inset_for(self.size);
        let (role, glyph) = match self.size.unwrap_or(a.control_size()) {
            ControlSize::Sm => (TextRole::Caption, a.caption_glyph()),
            ControlSize::Md | ControlSize::Lg => (a.label_role(), a.label_glyph()),
        };
        let inactive = self.disabled || self.loading;
        let focus_color = a.workspace_colors().focus.gpui();
        let (bg, fg, border, hover_bg, hover_fg, hover_border) =
            resolve_button_colors(a, self.variant, self.tone, false);

        let mut el = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Button)
            .aria_label(self.label.clone())
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .gap(px(glyph.gap))
            .h(height)
            .min_w(s.target_min())
            // The painted face owns the stroke. Reserve its inset without shrinking the face.
            .px(inset + px(1.))
            .rounded(a.radius())
            .text_color(fg)
            .font_family(a.sans_family())
            .type_role_tight(a, role)
            .font_weight(FontWeight::MEDIUM)
            .whitespace_nowrap()
            .when(self.block, |el| el.w_full())
            .when(inactive, |el| el.opacity(0.5))
            .when(!inactive, |el| {
                el.cursor_pointer()
                    .focus_visible(move |style| {
                        // Keep the focus border inside the existing horizontal space.
                        #[cfg(target_family = "wasm")]
                        let style = style.px(inset - px(1.));
                        super::motion::focus_ring(style, focus_color)
                    })
            })
            .when_some(self.tooltip, |el, tip| {
                el.tooltip(move |window, cx| Tooltip::new(tip.clone()).build(window, cx))
            });

        let (target, motion) = super::motion::control_motion(el, self.id, a, inactive, window, cx);
        let hot = motion.hovered || motion.pressed;
        let face = div()
            .rounded(a.radius())
            .border_1()
            .border_color(if hot { hover_border } else { border })
            .bg(if hot { hover_bg } else { bg });
        el = target.text_color(if hot { hover_fg } else { fg })
            .child(motion.face(a, face, self.variant != ButtonVariant::Ghost));
        if !inactive && let Some(handler) = self.on_click {
            el = el
                .tab_index(0)
                .on_click(move |event, window, cx| handler(event, window, cx));
        }

        let mut content = div().relative().top(-motion.lift).flex().items_center().gap(px(glyph.gap));
        if self.loading {
            content = content.child(super::loading_indicator::spinner(a, px(glyph.size), fg));
        } else if let Some(icon) = self.icon {
            content = content.child(icon.with_size(px(glyph.size) * motion.scale));
        }

        el.child(content.child(self.label))
    }
}

/// Canonical icon-only button for toolbars, titlebars, and compact chrome.
/// Enforces an accessible `label` (also used as default tooltip), inherits
/// `ControlSize` and Density geometry, and renders natively on GPUI `div()`
/// without `KitButton` wrapper overhead.
#[derive(IntoElement)]
pub struct IconButton {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    tooltip: Option<SharedString>,
    icon: Icon,
    variant: ButtonVariant,
    tone: Tone,
    size: Option<ControlSize>,
    selected: bool,
    disabled: bool,
    loading: bool,
    badge: Option<usize>,
    managed_focus: Option<(gpui_kit::FocusHandle, bool)>,
    expanded: Option<bool>,
    joined_radii: Option<(gpui_kit::Pixels, gpui_kit::Pixels)>,
    on_click: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl IconButton {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        icon: Icon,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            tooltip: None,
            icon,
            variant: ButtonVariant::Ghost,
            tone: Tone::Neutral,
            size: None,
            selected: false,
            disabled: false,
            loading: false,
            badge: None,
            managed_focus: None,
            expanded: None,
            joined_radii: None,
            on_click: None,
        }
    }

    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.variant = variant;
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn size(mut self, size: ControlSize) -> Self {
        self.size = Some(size);
        self
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }

    pub(super) fn joined(mut self, radii: (gpui_kit::Pixels, gpui_kit::Pixels)) -> Self {
        self.joined_radii = Some(radii);
        self
    }

    /// Announces whether the region this button shows or hides is open.
    pub fn expanded(mut self, open: bool) -> Self {
        self.expanded = Some(open);
        self
    }

    pub(crate) fn managed_focus(mut self, handle: &gpui_kit::FocusHandle, stop: bool) -> Self {
        self.managed_focus = Some((handle.clone(), stop));
        self
    }

    /// Shows a compact numeric badge in the top-right corner when count > 0.
    pub fn badge(mut self, count: usize) -> Self {
        self.badge = (count > 0).then_some(count);
        self
    }

    /// Overrides the tooltip text (defaults to the accessible `label`).
    pub fn tooltip(mut self, tooltip: impl Into<SharedString>) -> Self {
        self.tooltip = Some(tooltip.into());
        self
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for IconButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let s = a.spatial();
        let palette = a.palette();
        let extent = a.control_height(self.size).max(s.target_min());
        let (left, right) = self.joined_radii.unwrap_or_else(|| (a.radius(), a.radius()));
        let glyph_size = match self.size.unwrap_or(a.control_size()) {
            ControlSize::Sm => s.icon_size_sm(),
            ControlSize::Md => s.icon_size_md(),
            ControlSize::Lg => s.icon_size_lg(),
        };
        let inactive = self.disabled || self.loading;
        let focus_color = a.workspace_colors().focus.gpui();
        let tip = self.tooltip.unwrap_or_else(|| self.label.clone());
        let (bg, fg, border, hover_bg, hover_fg, hover_border) =
            resolve_button_colors(a, self.variant, self.tone, self.selected);

        let mut el = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Button)
            .aria_label(self.label)
            .aria_toggled(if self.selected {
                Toggled::True
            } else {
                Toggled::False
            })
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .w(extent)
            .h(extent)
            .min_w(extent)
            .rounded_tl(left)
            .rounded_bl(left)
            .rounded_tr(right)
            .rounded_br(right)
            .text_color(fg)
            .when(inactive, |el| el.opacity(0.5))
            .when(!inactive, |el| {
                el.cursor_pointer()
                    .focus_visible(move |style| super::motion::focus_ring(style, focus_color))
            })
            .tooltip(move |window, cx| Tooltip::new(tip.clone()).build(window, cx));

        let (target, motion) = super::motion::control_motion(el, self.id, a, inactive, window, cx);
        let hot = motion.hovered || motion.pressed;
        let face = div()
            .rounded_tl(left)
            .rounded_bl(left)
            .rounded_tr(right)
            .rounded_br(right)
            .border_1()
            .border_color(if hot { hover_border } else { border })
            .bg(if hot { hover_bg } else { bg });
        el = target.text_color(if hot { hover_fg } else { fg })
            .child(motion.face(a, face, self.variant != ButtonVariant::Ghost));
        if !inactive && let Some(handler) = self.on_click {
            el = el
                .tab_index(0)
                .on_click(move |event, window, cx| handler(event, window, cx));
        }

        if let Some(open) = self.expanded {
            el = el.aria_expanded(open);
        }
        if let Some((handle, stop)) = self.managed_focus {
            el = el.track_focus(&handle).tab_stop(stop);
        }

        if self.loading {
            el = el.child(super::loading_indicator::spinner(a, glyph_size, fg));
        } else {
            el = el.child(div().relative().top(-motion.lift).child(self.icon.with_size(glyph_size * motion.scale)));
        }

        if let Some(count) = self.badge {
            let text: SharedString = if count > 99 {
                SharedString::new_static("99+")
            } else {
                count.to_string().into()
            };
            el = el.child(
                div()
                    .absolute()
                    .top(px(1.))
                    .right(px(1.))
                    .px(s.gap_sm())
                    .h(a.text_line_height(TextRole::Caption))
                    .min_w(a.text_line_height(TextRole::Caption))
                    .rounded_full()
                    .bg(palette.primary.gpui())
                    .flex()
                    .items_center()
                    .justify_center()
                    .type_role_tight(a, TextRole::Caption)
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(palette.on_primary.gpui())
                    .child(text),
            );
        }

        el
    }
}

#[cfg(all(test, feature = "test-support"))]
mod tests {
    use super::*;
    use crate::{ControlSize, Density, IconName, Scheme, specs::button};
    use gpui_kit::{
        AppContext as _, Bounds, Context, HeadlessAppContext, Render, WindowBounds, WindowOptions,
        open_window, platform, point, size, test::TestWindowExt as _,
    };
    use std::sync::Arc;

    struct Actions {
        appearance: Appearance,
        activations: Vec<&'static str>,
    }

    impl Render for Actions {
        fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
            let a = &self.appearance;
            let activate = |name| {
                cx.listener(move |view, _: &ClickEvent, _, cx| {
                    view.activations.push(name);
                    cx.notify();
                })
            };
            let glyph = || IconName::Play.render(a.spatial().icon_size_lg());
            a.canvas()
                .size_full()
                .flex()
                .items_center()
                .child(
                    Button::new(a, "save", "Save")
                        .icon(glyph())
                        .on_click(activate("save")),
                )
                .child(
                    Button::new(a, "busy", "Saving")
                        .loading(true)
                        .on_click(activate("busy")),
                )
                .child(
                    IconButton::new(a, "locked", "Locked", glyph())
                        .disabled(true)
                        .on_click(activate("locked")),
                )
                .child(IconButton::new(a, "play", "Play", glyph()).on_click(activate("play")))
        }
    }

    #[test]
    fn paired_glyphs_follow_text_and_only_available_actions_accept_keyboard_activation() {
        let text = platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(crate::Assets));
        let (handle, view) = app.update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            for density in Density::ALL {
                let a = appearance.region(Some(density));
                let filters = a.filter_controls();
                assert_eq!(filters.control_height(None), a.spatial().control_height_sm());
                assert_eq!(filters.text_size(filters.field_role()), px(12.));
                assert_eq!(filters.text_size(filters.label_role()), px(12.));
                assert_eq!(filters.label_glyph().size, a.caption_glyph().size);
                assert_eq!(filters.label_glyph().gap, a.caption_glyph().gap);
                let form = filters.form_controls();
                assert_eq!(form.text_size(form.label_role()), px(14.));
                assert_eq!(filters.form_controls().control_height(None), a.spatial().control_height_md());
                assert_eq!(a.text_size(a.field_role()), px(14.));
                for (size, expected) in [
                    (button::Size::Sm, a.caption_glyph()),
                    (button::Size::Md, a.label_glyph()),
                    (button::Size::Lg, a.label_glyph()),
                ] {
                    let slots = button::resolve(button::Props {
                        size,
                        ..Default::default()
                    });
                    assert_eq!(slots.root.resolve_gap(&a), Some(px(expected.gap)));
                }
            }
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(640.), px(180.)),
                    })),
                    focus: false,
                    show: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Actions {
                        appearance: appearance.with_control_size(ControlSize::Sm),
                        activations: Vec::new(),
                    })
                },
            )
            .unwrap()
        });
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            window.focus_next(cx);
            window.render_frame(cx);
            // Tab stops use GPUI's implicit focus handles. Verify the actual key
            // target by its callback, including the disabled and pending peers.
            let save = window.focused(cx).expect("Save must be focusable");
            window.press("enter", cx);
            assert_eq!(view.read(cx).activations, ["save"]);
            window.focus_next(cx);
            window.render_frame(cx);
            let play = window.focused(cx).expect("Play must be focusable");
            assert_ne!(save, play);
            window.press("space", cx);
            assert_eq!(view.read(cx).activations, ["save", "play"]);
        })
        .unwrap();
    }
}
