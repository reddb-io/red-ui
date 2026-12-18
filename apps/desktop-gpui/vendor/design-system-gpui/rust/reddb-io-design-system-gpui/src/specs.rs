//! Generated renderer-agnostic Component Specs for GPUI.
//!
//! DO NOT EDIT BY HAND — regenerate with `pnpm --filter @reddb-io/catalogue spec:build`.
//! Every slot resolves against `&Appearance` using the exact same spatial, radius,
//! surface, border, and typography tokens compiled to Web Tailwind recipes.

#![allow(dead_code)]

use crate::{Appearance, TextRole, TypeRole as _};
use gpui_kit::{AnyElement, Div, ElementId, FontWeight, IntoElement as _, Pixels, Styled as _, px, transparent_black};

#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecDirection { Column, Row }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecAlign { Stretch, Start, Center, End, Baseline }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecJustify { Start, Center, End, Between }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecGap { None, GlyphCaption, GlyphLabel, Sm, Md, Lg, LayoutSm, LayoutMd, LayoutLg, Section }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecPadding { None, GapSm, GapMd, Sm, Md, Lg, Section }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecMinHeight { ControlXs, ControlSm, ControlMd, ControlLg, TargetMin }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecMinWidth { Zero, TargetMin }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecRadius { None, Sm, Md, Lg, Full }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecSurface { Transparent, Base, Raised, Sunken, Overlay, Primary, Muted }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecBorder { None, Muted, ControlEdge, Primary, Transparent }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecText { Foreground, InkMuted, OnPrimary, OnFeedback }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecTypeRole { Caption, Label, Body, Code, Heading, Title, Eyebrow, Display }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecWeight { Regular, Medium, Bold }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecOverflow { Visible, Hidden, Auto }
#[derive(Clone, Copy, Debug, Eq, PartialEq)] pub enum SpecMotion { None, Tactile, HoverLift, SurfacePop, SlideReveal }

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub struct SpecSlot {
    pub direction: Option<SpecDirection>,
    pub wrap: Option<bool>,
    pub align: Option<SpecAlign>,
    pub justify: Option<SpecJustify>,
    pub gap: Option<SpecGap>,
    pub padding: Option<SpecPadding>,
    pub padding_x: Option<SpecPadding>,
    pub padding_y: Option<SpecPadding>,
    pub min_height: Option<SpecMinHeight>,
    pub min_width: Option<SpecMinWidth>,
    pub width_full: Option<bool>,
    pub radius: Option<SpecRadius>,
    pub surface: Option<SpecSurface>,
    pub border: Option<SpecBorder>,
    pub text: Option<SpecText>,
    pub type_role: Option<SpecTypeRole>,
    pub weight: Option<SpecWeight>,
    pub overflow: Option<SpecOverflow>,
    pub motion: Option<SpecMotion>,
}

impl SpecSlot {
    pub fn resolve_gap(&self, a: &Appearance) -> Option<Pixels> {
        let s = a.spatial();
        self.gap.map(|g| match g {
            SpecGap::None => px(0.),
            SpecGap::GlyphCaption => px(a.caption_glyph().gap),
            SpecGap::GlyphLabel => px(a.label_glyph().gap),
            SpecGap::Sm => s.gap_sm(),
            SpecGap::Md => s.gap_md(),
            SpecGap::Lg => s.gap_lg(),
            SpecGap::LayoutSm => s.layout_gap_sm(),
            SpecGap::LayoutMd => s.layout_gap_md(),
            SpecGap::LayoutLg => s.layout_gap_lg(),
            SpecGap::Section => s.section_gap(),
        })
    }

    fn resolve_padding(p: SpecPadding, a: &Appearance) -> Pixels {
        let s = a.spatial();
        match p {
            SpecPadding::None => px(0.),
            SpecPadding::GapSm => s.gap_sm(),
            SpecPadding::GapMd => s.gap_md(),
            SpecPadding::Sm => s.inset_sm(),
            SpecPadding::Md => s.inset_md(),
            SpecPadding::Lg => s.inset_lg(),
            SpecPadding::Section => s.section_inset(),
        }
    }

    /// Apply every resolved token from this slot directly onto a GPUI `Div`.
    pub fn apply(&self, mut el: Div, a: &Appearance) -> Div {
        let s = a.spatial();
        let p = a.palette();
        el = el.flex();
        if let Some(dir) = self.direction {
            el = match dir {
                SpecDirection::Column => el.flex_col(),
                SpecDirection::Row => el.flex_row(),
            };
        }
        if self.wrap == Some(true) { el = el.flex_wrap(); }
        if let Some(align) = self.align {
            el = match align {
                SpecAlign::Stretch => el,
                SpecAlign::Start => el.items_start(),
                SpecAlign::Center | SpecAlign::Baseline => el.items_center(),
                SpecAlign::End => el.items_end(),
            };
        }
        if let Some(justify) = self.justify {
            el = match justify {
                SpecJustify::Start => el.justify_start(),
                SpecJustify::Center => el.justify_center(),
                SpecJustify::End => el.justify_end(),
                SpecJustify::Between => el.justify_between(),
            };
        }
        if let Some(gap) = self.resolve_gap(a) { el = el.gap(gap); }
        if let Some(pad) = self.padding { el = el.p(Self::resolve_padding(pad, a)); }
        if let Some(pad) = self.padding_x { el = el.px(Self::resolve_padding(pad, a)); }
        if let Some(pad) = self.padding_y { el = el.py(Self::resolve_padding(pad, a)); }
        if let Some(mh) = self.min_height {
            let h = match mh {
                SpecMinHeight::ControlXs => s.control_height_xs(),
                SpecMinHeight::ControlSm => s.control_height_sm(),
                SpecMinHeight::ControlMd => s.control_height_md(),
                SpecMinHeight::ControlLg => s.control_height_lg(),
                SpecMinHeight::TargetMin => s.target_min(),
            };
            el = el.min_h(h);
        }
        if let Some(mw) = self.min_width {
            el = match mw {
                SpecMinWidth::Zero => el.min_w_0(),
                SpecMinWidth::TargetMin => el.min_w(s.target_min()),
            };
        }
        if self.width_full == Some(true) { el = el.w_full(); }
        if let Some(radius) = self.radius {
            el = match radius {
                SpecRadius::None => el.rounded(px(0.)),
                SpecRadius::Sm => el.rounded(px(2.)),
                SpecRadius::Md => el.rounded(a.radius()),
                SpecRadius::Lg => el.rounded(a.panel_radius()),
                SpecRadius::Full => el.rounded(px(9999.)),
            };
        }
        if let Some(surface) = self.surface {
            el = match surface {
                SpecSurface::Transparent => el.bg(transparent_black()),
                SpecSurface::Base => el.bg(p.canvas.gpui()),
                SpecSurface::Raised => el.bg(p.raised.gpui()),
                SpecSurface::Sunken => el.bg(p.sunken.gpui()),
                SpecSurface::Overlay => el.bg(p.raised.gpui()),
                SpecSurface::Primary => el.bg(p.primary.gpui()),
                SpecSurface::Muted => el.bg(p.sunken.gpui()),
            };
        }
        if let Some(border) = self.border {
            el = match border {
                SpecBorder::None => el,
                SpecBorder::Muted => el.border_1().border_color(p.border.gpui()),
                SpecBorder::ControlEdge => el.border_1().border_color(a.workspace_colors().edge.gpui()),
                SpecBorder::Primary => el.border_1().border_color(p.primary.gpui()),
                SpecBorder::Transparent => el.border_1().border_color(transparent_black()),
            };
        }
        if let Some(text) = self.text {
            el = match text {
                SpecText::Foreground => el.text_color(p.ink.gpui()),
                SpecText::InkMuted => el.text_color(p.muted.gpui()),
                SpecText::OnPrimary => el.text_color(p.on_primary.gpui()),
                SpecText::OnFeedback => el.text_color(p.on_primary.gpui()),
            };
        }
        if let Some(role) = self.type_role {
            let r = match role {
                SpecTypeRole::Caption | SpecTypeRole::Eyebrow => TextRole::Caption,
                SpecTypeRole::Label => a.label_role(),
                SpecTypeRole::Body => TextRole::Body,
                SpecTypeRole::Code => TextRole::Code,
                SpecTypeRole::Heading => TextRole::Heading,
                SpecTypeRole::Title | SpecTypeRole::Display => TextRole::Title,
            };
            el = el.type_role(a, r);
        }
        if let Some(weight) = self.weight {
            el = el.font_weight(match weight {
                SpecWeight::Regular => FontWeight::NORMAL,
                SpecWeight::Medium => FontWeight::MEDIUM,
                SpecWeight::Bold => FontWeight::BOLD,
            });
        }
        if self.overflow == Some(SpecOverflow::Hidden) { el = el.overflow_hidden(); }
        if self.motion == Some(SpecMotion::HoverLift) {
            el = crate::base::motion::with_hover_lift(el, a, false);
        }
        el
    }

    /// Apply every resolved token plus any entrance animation declared by `SpecMotion`.
    pub fn apply_animated(&self, el: Div, id: impl Into<ElementId>, a: &Appearance) -> AnyElement {
        let styled = self.apply(el, a);
        match self.motion {
            Some(SpecMotion::SurfacePop) => crate::base::motion::surface_pop(styled, id, a),
            Some(SpecMotion::SlideReveal) => crate::base::motion::slide_reveal(styled, id, a, px(0.), px(6.)),
            _ => styled.into_any_element(),
        }
    }
}

pub mod action_panel {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub actions: SpecSlot,
        pub description: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.actions.direction = Some(SpecDirection::Row);
        slots.actions.align = Some(SpecAlign::Center);
        slots.actions.gap = Some(SpecGap::Sm);
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Caption);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.wrap = Some(true);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.justify = Some(SpecJustify::Between);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Heading);
        slots.title.weight = Some(SpecWeight::Medium);
        slots
    }
}

pub mod page_frame {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub aside: SpecSlot,
        pub body: SpecSlot,
        pub header: SpecSlot,
        pub inner: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Layout {
        Dashboard,
        Detail,
        List,
        #[default]
        Settings,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub layout: Layout,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.aside.direction = Some(SpecDirection::Column);
        slots.aside.gap = Some(SpecGap::LayoutMd);
        slots.aside.min_width = Some(SpecMinWidth::Zero);
        slots.body.direction = Some(SpecDirection::Column);
        slots.body.gap = Some(SpecGap::LayoutMd);
        slots.body.min_width = Some(SpecMinWidth::Zero);
        slots.header.direction = Some(SpecDirection::Row);
        slots.header.wrap = Some(true);
        slots.header.align = Some(SpecAlign::Start);
        slots.header.justify = Some(SpecJustify::Between);
        slots.header.gap = Some(SpecGap::Md);
        slots.header.padding_y = Some(SpecPadding::Md);
        slots.header.border = Some(SpecBorder::Muted);
        slots.inner.direction = Some(SpecDirection::Column);
        slots.inner.gap = Some(SpecGap::LayoutMd);
        slots.inner.min_width = Some(SpecMinWidth::Zero);
        slots.inner.width_full = Some(true);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.padding_x = Some(SpecPadding::Md);
        slots.root.padding_y = Some(SpecPadding::Lg);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.text = Some(SpecText::Foreground);
        match props.layout {
            Layout::Dashboard => {
                slots.root.padding_x = Some(SpecPadding::Sm);
                slots.root.padding_y = Some(SpecPadding::Md);
                slots.inner.gap = Some(SpecGap::LayoutSm);
                slots.body.gap = Some(SpecGap::LayoutSm);
            }
            Layout::Detail => {
                slots.inner.gap = Some(SpecGap::LayoutMd);
                slots.body.gap = Some(SpecGap::LayoutMd);
            }
            Layout::List => {
                slots.inner.gap = Some(SpecGap::LayoutMd);
                slots.body.gap = Some(SpecGap::LayoutMd);
            }
            Layout::Settings => {
                slots.inner.gap = Some(SpecGap::LayoutMd);
                slots.body.gap = Some(SpecGap::LayoutMd);
            }
        }
        slots
    }
}

pub mod page_heading {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub actions: SpecSlot,
        pub copy: SpecSlot,
        pub description: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.actions.direction = Some(SpecDirection::Row);
        slots.actions.wrap = Some(true);
        slots.actions.align = Some(SpecAlign::Center);
        slots.actions.gap = Some(SpecGap::Sm);
        slots.copy.direction = Some(SpecDirection::Column);
        slots.copy.gap = Some(SpecGap::Sm);
        slots.copy.min_width = Some(SpecMinWidth::Zero);
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Body);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.wrap = Some(true);
        slots.root.align = Some(SpecAlign::End);
        slots.root.justify = Some(SpecJustify::Between);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding_y = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.border = Some(SpecBorder::Muted);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Title);
        slots.title.weight = Some(SpecWeight::Medium);
        slots
    }
}

pub mod sidebar_panel {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub body: SpecSlot,
        pub controls: SpecSlot,
        pub footer: SpecSlot,
        pub header: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
        pub toolbar: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.body.direction = Some(SpecDirection::Column);
        slots.body.padding_x = Some(SpecPadding::Sm);
        slots.body.padding_y = Some(SpecPadding::Sm);
        slots.body.min_width = Some(SpecMinWidth::Zero);
        slots.body.overflow = Some(SpecOverflow::Auto);
        slots.controls.direction = Some(SpecDirection::Column);
        slots.controls.gap = Some(SpecGap::Md);
        slots.controls.padding_x = Some(SpecPadding::Md);
        slots.controls.padding_y = Some(SpecPadding::Sm);
        slots.footer.direction = Some(SpecDirection::Row);
        slots.footer.align = Some(SpecAlign::Center);
        slots.footer.gap = Some(SpecGap::Sm);
        slots.footer.padding = Some(SpecPadding::Sm);
        slots.footer.border = Some(SpecBorder::Muted);
        slots.header.direction = Some(SpecDirection::Row);
        slots.header.wrap = Some(true);
        slots.header.align = Some(SpecAlign::Center);
        slots.header.justify = Some(SpecJustify::Between);
        slots.header.gap = Some(SpecGap::Md);
        slots.header.padding_x = Some(SpecPadding::Md);
        slots.header.padding_y = Some(SpecPadding::Sm);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.surface = Some(SpecSurface::Sunken);
        slots.root.text = Some(SpecText::Foreground);
        slots.root.overflow = Some(SpecOverflow::Hidden);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Heading);
        slots.title.weight = Some(SpecWeight::Bold);
        slots.toolbar.direction = Some(SpecDirection::Row);
        slots.toolbar.wrap = Some(true);
        slots.toolbar.align = Some(SpecAlign::Center);
        slots.toolbar.justify = Some(SpecJustify::Between);
        slots.toolbar.gap = Some(SpecGap::Sm);
        slots.toolbar.padding_x = Some(SpecPadding::Sm);
        slots.toolbar.padding_y = Some(SpecPadding::Sm);
        slots.toolbar.border = Some(SpecBorder::Muted);
        slots
    }
}

pub mod sidebar_rail {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub item: SpecSlot,
        pub label: SpecSlot,
        pub region: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Labelled {
        #[default]
        False,
        True,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub labelled: Labelled,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.item.align = Some(SpecAlign::Center);
        slots.item.justify = Some(SpecJustify::Center);
        slots.item.min_height = Some(SpecMinHeight::ControlMd);
        slots.item.radius = Some(SpecRadius::Md);
        slots.item.text = Some(SpecText::InkMuted);
        slots.item.type_role = Some(SpecTypeRole::Label);
        slots.item.motion = Some(SpecMotion::Tactile);
        slots.label.text = Some(SpecText::InkMuted);
        slots.label.type_role = Some(SpecTypeRole::Caption);
        slots.region.direction = Some(SpecDirection::Column);
        slots.region.align = Some(SpecAlign::Center);
        slots.region.gap = Some(SpecGap::Md);
        slots.region.width_full = Some(true);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.gap = Some(SpecGap::Sm);
        slots.root.padding = Some(SpecPadding::Sm);
        slots.root.surface = Some(SpecSurface::Sunken);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        match props.labelled {
            Labelled::False => {
            }
            Labelled::True => {
                slots.region.gap = Some(SpecGap::Lg);
                slots.item.direction = Some(SpecDirection::Column);
                slots.item.gap = Some(SpecGap::Sm);
                slots.item.padding = Some(SpecPadding::Sm);
                slots.item.width_full = Some(true);
            }
        }
        slots
    }
}

pub mod toolbar {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub item: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Size {
        Lg,
        #[default]
        Md,
        Sm,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub size: Size,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.item.align = Some(SpecAlign::Center);
        slots.item.padding_x = Some(SpecPadding::Sm);
        slots.item.type_role = Some(SpecTypeRole::Body);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.gap = Some(SpecGap::Sm);
        slots.root.padding = Some(SpecPadding::Sm);
        slots.root.radius = Some(SpecRadius::Md);
        slots.root.surface = Some(SpecSurface::Base);
        slots.root.border = Some(SpecBorder::Muted);
        match props.size {
            Size::Lg => {
                slots.item.min_height = Some(SpecMinHeight::ControlLg);
            }
            Size::Md => {
                slots.item.min_height = Some(SpecMinHeight::ControlMd);
            }
            Size::Sm => {
                slots.item.min_height = Some(SpecMinHeight::ControlSm);
            }
        }
        slots
    }
}

pub mod alert {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub body: SpecSlot,
        pub description: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.body.direction = Some(SpecDirection::Column);
        slots.body.gap = Some(SpecGap::Sm);
        slots.body.min_width = Some(SpecMinWidth::Zero);
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Caption);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.align = Some(SpecAlign::Start);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Body);
        slots.title.weight = Some(SpecWeight::Medium);
        slots
    }
}

pub mod badge {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Size {
        Lg,
        Md,
        #[default]
        Sm,
        Xs,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub size: Size,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.justify = Some(SpecJustify::Center);
        slots.root.gap = Some(SpecGap::GlyphCaption);
        slots.root.radius = Some(SpecRadius::Md);
        slots.root.border = Some(SpecBorder::Transparent);
        slots.root.type_role = Some(SpecTypeRole::Caption);
        slots.root.weight = Some(SpecWeight::Medium);
        match props.size {
            Size::Lg => {
                slots.root.gap = Some(SpecGap::GlyphLabel);
                slots.root.padding_x = Some(SpecPadding::Md);
                slots.root.min_height = Some(SpecMinHeight::ControlMd);
                slots.root.type_role = Some(SpecTypeRole::Label);
            }
            Size::Md => {
                slots.root.gap = Some(SpecGap::GlyphLabel);
                slots.root.padding_x = Some(SpecPadding::Sm);
                slots.root.min_height = Some(SpecMinHeight::ControlSm);
                slots.root.type_role = Some(SpecTypeRole::Label);
            }
            Size::Sm => {
                slots.root.padding_x = Some(SpecPadding::GapMd);
                slots.root.min_height = Some(SpecMinHeight::ControlXs);
            }
            Size::Xs => {
                slots.root.padding_x = Some(SpecPadding::GapSm);
                slots.root.min_height = Some(SpecMinHeight::ControlXs);
                slots.root.radius = Some(SpecRadius::Sm);
            }
        }
        slots
    }
}

pub mod button {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Size {
        Lg,
        #[default]
        Md,
        Sm,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Variant {
        Ghost,
        Primary,
        #[default]
        Secondary,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub size: Size,
        pub variant: Variant,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.justify = Some(SpecJustify::Center);
        slots.root.gap = Some(SpecGap::GlyphLabel);
        slots.root.radius = Some(SpecRadius::Md);
        slots.root.type_role = Some(SpecTypeRole::Label);
        slots.root.weight = Some(SpecWeight::Medium);
        match props.size {
            Size::Lg => {
                slots.root.padding_x = Some(SpecPadding::Lg);
                slots.root.min_height = Some(SpecMinHeight::ControlLg);
            }
            Size::Md => {
                slots.root.padding_x = Some(SpecPadding::Md);
                slots.root.min_height = Some(SpecMinHeight::ControlMd);
            }
            Size::Sm => {
                slots.root.gap = Some(SpecGap::GlyphCaption);
                slots.root.padding_x = Some(SpecPadding::Sm);
                slots.root.min_height = Some(SpecMinHeight::ControlSm);
                slots.root.type_role = Some(SpecTypeRole::Caption);
            }
        }
        match props.variant {
            Variant::Ghost => {
                slots.root.surface = Some(SpecSurface::Transparent);
                slots.root.border = Some(SpecBorder::Transparent);
                slots.root.text = Some(SpecText::InkMuted);
            }
            Variant::Primary => {
                slots.root.surface = Some(SpecSurface::Primary);
                slots.root.border = Some(SpecBorder::Transparent);
                slots.root.text = Some(SpecText::OnPrimary);
            }
            Variant::Secondary => {
                slots.root.surface = Some(SpecSurface::Transparent);
                slots.root.border = Some(SpecBorder::ControlEdge);
                slots.root.text = Some(SpecText::Foreground);
            }
        }
        slots
    }
}

pub mod card {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub body: SpecSlot,
        pub description: SpecSlot,
        pub footer: SpecSlot,
        pub header: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Padding {
        #[default]
        Md,
        None,
        Sm,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Variant {
        #[default]
        Outline,
        Plain,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub padding: Padding,
        pub variant: Variant,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.body.direction = Some(SpecDirection::Column);
        slots.body.gap = Some(SpecGap::LayoutSm);
        slots.body.min_width = Some(SpecMinWidth::Zero);
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Body);
        slots.footer.direction = Some(SpecDirection::Row);
        slots.footer.wrap = Some(true);
        slots.footer.align = Some(SpecAlign::Center);
        slots.footer.gap = Some(SpecGap::Md);
        slots.header.direction = Some(SpecDirection::Column);
        slots.header.gap = Some(SpecGap::Sm);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.root.overflow = Some(SpecOverflow::Hidden);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Heading);
        match props.padding {
            Padding::Md => {
                slots.header.padding = Some(SpecPadding::Md);
                slots.body.padding = Some(SpecPadding::Md);
                slots.footer.padding = Some(SpecPadding::Md);
            }
            Padding::None => {
                slots.header.padding = Some(SpecPadding::None);
                slots.body.padding = Some(SpecPadding::None);
                slots.footer.padding = Some(SpecPadding::None);
            }
            Padding::Sm => {
                slots.header.padding = Some(SpecPadding::Sm);
                slots.body.padding = Some(SpecPadding::Sm);
                slots.footer.padding = Some(SpecPadding::Sm);
            }
        }
        match props.variant {
            Variant::Outline => {
                slots.root.border = Some(SpecBorder::Muted);
            }
            Variant::Plain => {
                slots.root.border = Some(SpecBorder::Transparent);
            }
        }
        slots
    }
}

pub mod celebration {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub overlay: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.overlay.overflow = Some(SpecOverflow::Visible);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.justify = Some(SpecJustify::Center);
        slots
    }
}

pub mod control_group {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Orientation {
        #[default]
        Horizontal,
        Vertical,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub orientation: Orientation,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.root.gap = Some(SpecGap::Sm);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        match props.orientation {
            Orientation::Horizontal => {
                slots.root.direction = Some(SpecDirection::Row);
                slots.root.wrap = Some(true);
                slots.root.align = Some(SpecAlign::Center);
            }
            Orientation::Vertical => {
                slots.root.direction = Some(SpecDirection::Column);
                slots.root.wrap = Some(false);
                slots.root.align = Some(SpecAlign::Stretch);
            }
        }
        slots
    }
}

pub mod dialog {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub actions: SpecSlot,
        pub body: SpecSlot,
        pub description: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.actions.direction = Some(SpecDirection::Row);
        slots.actions.wrap = Some(true);
        slots.actions.align = Some(SpecAlign::Center);
        slots.actions.justify = Some(SpecJustify::End);
        slots.actions.gap = Some(SpecGap::Sm);
        slots.body.direction = Some(SpecDirection::Column);
        slots.body.gap = Some(SpecGap::Md);
        slots.body.min_width = Some(SpecMinWidth::Zero);
        slots.body.overflow = Some(SpecOverflow::Auto);
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Body);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Lg);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Overlay);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.root.motion = Some(SpecMotion::SurfacePop);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Heading);
        slots.title.weight = Some(SpecWeight::Bold);
        slots
    }
}

pub mod divider {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub label: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.label.text = Some(SpecText::InkMuted);
        slots.label.type_role = Some(SpecTypeRole::Caption);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.gap = Some(SpecGap::Sm);
        slots.root.width_full = Some(true);
        slots
    }
}

pub mod empty_state {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub actions: SpecSlot,
        pub description: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.actions.direction = Some(SpecDirection::Row);
        slots.actions.wrap = Some(true);
        slots.actions.align = Some(SpecAlign::Center);
        slots.actions.justify = Some(SpecJustify::Center);
        slots.actions.gap = Some(SpecGap::Sm);
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Body);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.justify = Some(SpecJustify::Center);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Lg);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Sunken);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Heading);
        slots.title.weight = Some(SpecWeight::Medium);
        slots
    }
}

pub mod field {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub help: SpecSlot,
        pub label: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.help.text = Some(SpecText::InkMuted);
        slots.help.type_role = Some(SpecTypeRole::Caption);
        slots.label.text = Some(SpecText::Foreground);
        slots.label.type_role = Some(SpecTypeRole::Label);
        slots.label.weight = Some(SpecWeight::Medium);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.gap = Some(SpecGap::Sm);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots
    }
}

pub mod fieldset {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub description: SpecSlot,
        pub legend: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Caption);
        slots.legend.text = Some(SpecText::Foreground);
        slots.legend.type_role = Some(SpecTypeRole::Heading);
        slots.legend.weight = Some(SpecWeight::Medium);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Base);
        slots.root.border = Some(SpecBorder::Muted);
        slots
    }
}

pub mod heading {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Role {
        Display,
        #[default]
        Heading,
        Title,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub role: Role,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.root.text = Some(SpecText::Foreground);
        match props.role {
            Role::Display => {
                slots.root.type_role = Some(SpecTypeRole::Display);
            }
            Role::Heading => {
                slots.root.type_role = Some(SpecTypeRole::Heading);
            }
            Role::Title => {
                slots.root.type_role = Some(SpecTypeRole::Title);
            }
        }
        slots
    }
}

pub mod notification {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub copy: SpecSlot,
        pub description: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.copy.direction = Some(SpecDirection::Column);
        slots.copy.gap = Some(SpecGap::Sm);
        slots.copy.min_width = Some(SpecMinWidth::Zero);
        slots.description.text = Some(SpecText::InkMuted);
        slots.description.type_role = Some(SpecTypeRole::Caption);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.align = Some(SpecAlign::Start);
        slots.root.justify = Some(SpecJustify::Between);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Overlay);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Body);
        slots.title.weight = Some(SpecWeight::Medium);
        slots
    }
}

pub mod stack {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Align {
        Baseline,
        Center,
        End,
        Start,
        #[default]
        Stretch,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Direction {
        #[default]
        Column,
        Row,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Gap {
        LayoutLg,
        #[default]
        LayoutMd,
        LayoutSm,
        Lg,
        Md,
        None,
        Section,
        Sm,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Justify {
        Between,
        Center,
        End,
        #[default]
        Start,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Wrap {
        #[default]
        False,
        True,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub align: Align,
        pub direction: Direction,
        pub gap: Gap,
        pub justify: Justify,
        pub wrap: Wrap,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.root.min_width = Some(SpecMinWidth::Zero);
        match props.align {
            Align::Baseline => {
                slots.root.align = Some(SpecAlign::Baseline);
            }
            Align::Center => {
                slots.root.align = Some(SpecAlign::Center);
            }
            Align::End => {
                slots.root.align = Some(SpecAlign::End);
            }
            Align::Start => {
                slots.root.align = Some(SpecAlign::Start);
            }
            Align::Stretch => {
            }
        }
        match props.direction {
            Direction::Column => {
                slots.root.direction = Some(SpecDirection::Column);
            }
            Direction::Row => {
                slots.root.direction = Some(SpecDirection::Row);
            }
        }
        match props.gap {
            Gap::LayoutLg => {
                slots.root.gap = Some(SpecGap::LayoutLg);
            }
            Gap::LayoutMd => {
                slots.root.gap = Some(SpecGap::LayoutMd);
            }
            Gap::LayoutSm => {
                slots.root.gap = Some(SpecGap::LayoutSm);
            }
            Gap::Lg => {
                slots.root.gap = Some(SpecGap::Lg);
            }
            Gap::Md => {
                slots.root.gap = Some(SpecGap::Md);
            }
            Gap::None => {
                slots.root.gap = Some(SpecGap::None);
            }
            Gap::Section => {
                slots.root.gap = Some(SpecGap::Section);
            }
            Gap::Sm => {
                slots.root.gap = Some(SpecGap::Sm);
            }
        }
        match props.justify {
            Justify::Between => {
                slots.root.justify = Some(SpecJustify::Between);
            }
            Justify::Center => {
                slots.root.justify = Some(SpecJustify::Center);
            }
            Justify::End => {
                slots.root.justify = Some(SpecJustify::End);
            }
            Justify::Start => {
            }
        }
        match props.wrap {
            Wrap::False => {
                slots.root.wrap = Some(false);
            }
            Wrap::True => {
                slots.root.wrap = Some(true);
            }
        }
        slots
    }
}

pub mod tabs {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub content: SpecSlot,
        pub header: SpecSlot,
        pub list: SpecSlot,
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Size {
        Lg,
        Md,
        #[default]
        Sm,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub size: Size,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.content.padding_y = Some(SpecPadding::Md);
        slots.content.text = Some(SpecText::Foreground);
        slots.header.direction = Some(SpecDirection::Row);
        slots.header.wrap = Some(true);
        slots.header.align = Some(SpecAlign::Center);
        slots.header.gap = Some(SpecGap::Sm);
        slots.header.border = Some(SpecBorder::Muted);
        slots.list.direction = Some(SpecDirection::Row);
        slots.list.wrap = Some(true);
        slots.list.align = Some(SpecAlign::Center);
        slots.list.gap = Some(SpecGap::Sm);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        match props.size {
            Size::Lg => {
                slots.list.min_height = Some(SpecMinHeight::ControlLg);
            }
            Size::Md => {
                slots.list.min_height = Some(SpecMinHeight::ControlMd);
            }
            Size::Sm => {
                slots.list.min_height = Some(SpecMinHeight::ControlSm);
            }
        }
        slots
    }
}

pub mod text {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub root: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Ink {
        #[default]
        Default,
        Muted,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Role {
        #[default]
        Body,
        Caption,
        Code,
        Label,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub ink: Ink,
        pub role: Role,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        match props.ink {
            Ink::Default => {
                slots.root.text = Some(SpecText::Foreground);
            }
            Ink::Muted => {
                slots.root.text = Some(SpecText::InkMuted);
            }
        }
        match props.role {
            Role::Body => {
                slots.root.type_role = Some(SpecTypeRole::Body);
            }
            Role::Caption => {
                slots.root.type_role = Some(SpecTypeRole::Caption);
            }
            Role::Code => {
                slots.root.type_role = Some(SpecTypeRole::Code);
            }
            Role::Label => {
                slots.root.type_role = Some(SpecTypeRole::Label);
            }
        }
        slots
    }
}

pub mod kpi_card {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub label: SpecSlot,
        pub root: SpecSlot,
        pub sparkline: SpecSlot,
        pub value: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.label.type_role = Some(SpecTypeRole::Caption);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.root.motion = Some(SpecMotion::HoverLift);
        slots.sparkline.min_width = Some(SpecMinWidth::Zero);
        slots.value.type_role = Some(SpecTypeRole::Title);
        slots
    }
}

pub mod metric_strip {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub item: SpecSlot,
        pub label: SpecSlot,
        pub root: SpecSlot,
        pub value: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.item.direction = Some(SpecDirection::Column);
        slots.item.gap = Some(SpecGap::Sm);
        slots.label.text = Some(SpecText::InkMuted);
        slots.label.type_role = Some(SpecTypeRole::Caption);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.wrap = Some(true);
        slots.root.align = Some(SpecAlign::Center);
        slots.root.gap = Some(SpecGap::Lg);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.value.text = Some(SpecText::Foreground);
        slots.value.type_role = Some(SpecTypeRole::Heading);
        slots.value.weight = Some(SpecWeight::Medium);
        slots
    }
}

pub mod status_breakdown {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub legend: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.legend.direction = Some(SpecDirection::Row);
        slots.legend.wrap = Some(true);
        slots.legend.align = Some(SpecAlign::Center);
        slots.legend.gap = Some(SpecGap::Md);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.gap = Some(SpecGap::Sm);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Heading);
        slots.title.weight = Some(SpecWeight::Medium);
        slots
    }
}

pub mod viz_frame {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub footer: SpecSlot,
        pub header: SpecSlot,
        pub heading: SpecSlot,
        pub legend: SpecSlot,
        pub root: SpecSlot,
        pub stage: SpecSlot,
        pub state: SpecSlot,
        pub subtitle: SpecSlot,
        pub title: SpecSlot,
        pub toolbar: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub enum Surface {
        Bare,
        #[default]
        Card,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
        pub surface: Surface,
    }

    pub fn resolve(props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.footer.direction = Some(SpecDirection::Row);
        slots.footer.wrap = Some(true);
        slots.footer.align = Some(SpecAlign::Center);
        slots.footer.justify = Some(SpecJustify::Between);
        slots.footer.gap = Some(SpecGap::Sm);
        slots.footer.text = Some(SpecText::InkMuted);
        slots.footer.type_role = Some(SpecTypeRole::Caption);
        slots.header.direction = Some(SpecDirection::Row);
        slots.header.wrap = Some(true);
        slots.header.align = Some(SpecAlign::Start);
        slots.header.justify = Some(SpecJustify::Between);
        slots.header.gap = Some(SpecGap::Md);
        slots.header.min_width = Some(SpecMinWidth::Zero);
        slots.heading.direction = Some(SpecDirection::Column);
        slots.heading.gap = Some(SpecGap::Sm);
        slots.heading.min_width = Some(SpecMinWidth::Zero);
        slots.legend.direction = Some(SpecDirection::Row);
        slots.legend.wrap = Some(true);
        slots.legend.align = Some(SpecAlign::Center);
        slots.legend.gap = Some(SpecGap::Md);
        slots.legend.text = Some(SpecText::InkMuted);
        slots.legend.type_role = Some(SpecTypeRole::Caption);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.padding = Some(SpecPadding::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.root.text = Some(SpecText::Foreground);
        slots.root.overflow = Some(SpecOverflow::Hidden);
        slots.stage.direction = Some(SpecDirection::Column);
        slots.stage.min_width = Some(SpecMinWidth::Zero);
        slots.stage.width_full = Some(true);
        slots.stage.overflow = Some(SpecOverflow::Hidden);
        slots.state.direction = Some(SpecDirection::Column);
        slots.state.align = Some(SpecAlign::Center);
        slots.state.justify = Some(SpecJustify::Center);
        slots.state.gap = Some(SpecGap::Sm);
        slots.state.padding = Some(SpecPadding::Lg);
        slots.state.min_height = Some(SpecMinHeight::ControlLg);
        slots.state.radius = Some(SpecRadius::Md);
        slots.state.surface = Some(SpecSurface::Sunken);
        slots.state.text = Some(SpecText::InkMuted);
        slots.state.type_role = Some(SpecTypeRole::Body);
        slots.state.motion = Some(SpecMotion::SlideReveal);
        slots.subtitle.text = Some(SpecText::InkMuted);
        slots.subtitle.type_role = Some(SpecTypeRole::Caption);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Heading);
        slots.title.weight = Some(SpecWeight::Medium);
        slots.toolbar.direction = Some(SpecDirection::Row);
        slots.toolbar.wrap = Some(true);
        slots.toolbar.align = Some(SpecAlign::Center);
        slots.toolbar.gap = Some(SpecGap::Sm);
        match props.surface {
            Surface::Bare => {
                slots.root.padding = Some(SpecPadding::None);
                slots.root.radius = Some(SpecRadius::None);
                slots.root.surface = Some(SpecSurface::Transparent);
                slots.root.border = Some(SpecBorder::None);
            }
            Surface::Card => {
                slots.root.padding = Some(SpecPadding::Md);
                slots.root.surface = Some(SpecSurface::Raised);
                slots.root.border = Some(SpecBorder::Muted);
                slots.root.motion = Some(SpecMotion::HoverLift);
            }
        }
        slots
    }
}

pub mod hero {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub actions: SpecSlot,
        pub eyebrow: SpecSlot,
        pub lead: SpecSlot,
        pub root: SpecSlot,
        pub title: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.actions.direction = Some(SpecDirection::Row);
        slots.actions.wrap = Some(true);
        slots.actions.align = Some(SpecAlign::Center);
        slots.actions.gap = Some(SpecGap::Sm);
        slots.eyebrow.text = Some(SpecText::InkMuted);
        slots.eyebrow.type_role = Some(SpecTypeRole::Eyebrow);
        slots.eyebrow.weight = Some(SpecWeight::Medium);
        slots.lead.text = Some(SpecText::InkMuted);
        slots.lead.type_role = Some(SpecTypeRole::Body);
        slots.root.direction = Some(SpecDirection::Column);
        slots.root.gap = Some(SpecGap::Md);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.title.text = Some(SpecText::Foreground);
        slots.title.type_role = Some(SpecTypeRole::Display);
        slots.title.weight = Some(SpecWeight::Bold);
        slots
    }
}

pub mod stat_band {
    use super::*;

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Slots {
        pub label: SpecSlot,
        pub root: SpecSlot,
        pub value: SpecSlot,
    }

    #[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
    pub struct Props {
    }

    pub fn resolve(_props: Props) -> Slots {
        let mut slots = Slots::default();
        slots.label.text = Some(SpecText::InkMuted);
        slots.label.type_role = Some(SpecTypeRole::Caption);
        slots.root.direction = Some(SpecDirection::Row);
        slots.root.wrap = Some(true);
        slots.root.justify = Some(SpecJustify::Between);
        slots.root.gap = Some(SpecGap::Lg);
        slots.root.padding = Some(SpecPadding::Lg);
        slots.root.min_width = Some(SpecMinWidth::Zero);
        slots.root.width_full = Some(true);
        slots.root.radius = Some(SpecRadius::Lg);
        slots.root.surface = Some(SpecSurface::Raised);
        slots.root.border = Some(SpecBorder::Muted);
        slots.value.text = Some(SpecText::Foreground);
        slots.value.type_role = Some(SpecTypeRole::Title);
        slots.value.weight = Some(SpecWeight::Medium);
        slots
    }
}
