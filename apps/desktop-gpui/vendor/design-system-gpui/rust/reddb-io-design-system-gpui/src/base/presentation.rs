use super::{
    Logo,
    typography::{Eyebrow, Heading, Text},
};
use crate::{Appearance, Density, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Role, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    div, px,
};

/// 16:9 presentation slide canvas with neutral-density safe title area.
#[derive(IntoElement)]
pub struct SlideFrame {
    appearance: Appearance,
    children: crate::Children,
}

impl SlideFrame {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.region(Some(Density::Comfortable)),
            children: crate::Children::new(),
        }
    }
}

impl ParentElement for SlideFrame {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for SlideFrame {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let p = a.palette();
        div()
            .w_full()
            .min_w_0()
            .min_h(px(360.))
            .p(a.spatial().section_inset())
            .rounded(a.panel_radius())
            .border_1()
            .border_color(p.border.gpui())
            .bg(p.canvas.gpui())
            .text_color(p.ink.gpui())
            .flex()
            .flex_col()
            .gap(a.spatial().layout_gap_md())
            .children(self.children)
    }
}

/// Ordered sequence of presentation slides spaced by page-layout Density.
#[derive(IntoElement)]
pub struct Deck {
    appearance: Appearance,
    id: ElementId,
    slides: crate::Children,
}

impl Deck {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            slides: crate::Children::new(),
        }
    }
}

impl ParentElement for Deck {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.slides.extend(elements);
    }
}

impl RenderOnce for Deck {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(self.appearance.spatial().layout_gap_lg())
            .children(self.slides)
    }
}

/// Opening title slide composed inside `SlideFrame`.
#[derive(IntoElement)]
pub struct TitleSlide {
    appearance: Appearance,
    title: SharedString,
    subtitle: Option<SharedString>,
    eyebrow: Option<SharedString>,
    show_logo: bool,
}

impl TitleSlide {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            subtitle: None,
            eyebrow: None,
            show_logo: true,
        }
    }

    pub fn subtitle(mut self, subtitle: impl Into<SharedString>) -> Self {
        self.subtitle = Some(subtitle.into());
        self
    }

    pub fn eyebrow(mut self, eyebrow: impl Into<SharedString>) -> Self {
        self.eyebrow = Some(eyebrow.into());
        self
    }

    pub fn logo(mut self, show: bool) -> Self {
        self.show_logo = show;
        self
    }
}

impl RenderOnce for TitleSlide {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut frame = SlideFrame::new(a);
        if self.show_logo {
            frame = frame.child(Logo::new(a));
        }
        if let Some(eyebrow) = self.eyebrow {
            frame = frame.child(Eyebrow::new(a, eyebrow));
        }
        frame = frame.child(Heading::new(a, self.title).level(1).role(TextRole::Title));
        if let Some(subtitle) = self.subtitle {
            frame = frame.child(Text::new(a, subtitle).muted(true));
        }
        frame
    }
}

/// Section divider slide composed inside `SlideFrame`.
#[derive(IntoElement)]
pub struct SectionSlide {
    appearance: Appearance,
    title: SharedString,
    eyebrow: Option<SharedString>,
}

impl SectionSlide {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            eyebrow: None,
        }
    }

    pub fn eyebrow(mut self, eyebrow: impl Into<SharedString>) -> Self {
        self.eyebrow = Some(eyebrow.into());
        self
    }
}

impl RenderOnce for SectionSlide {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut frame = SlideFrame::new(a);
        if let Some(eyebrow) = self.eyebrow {
            frame = frame.child(Eyebrow::new(a, eyebrow));
        }
        frame.child(Heading::new(a, self.title).role(TextRole::Title))
    }
}

/// Two-column comparative slide composed inside `SlideFrame`.
#[derive(IntoElement)]
pub struct TwoColumnSlide {
    appearance: Appearance,
    title: SharedString,
    left: AnyElement,
    right: AnyElement,
}

impl TwoColumnSlide {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        left: impl IntoElement,
        right: impl IntoElement,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            left: left.into_any_element(),
            right: right.into_any_element(),
        }
    }
}

impl RenderOnce for TwoColumnSlide {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        SlideFrame::new(a)
            .child(Heading::new(a, self.title).role(TextRole::Heading))
            .child(
                div()
                    .w_full()
                    .flex_1()
                    .flex()
                    .flex_row()
                    .gap(a.spatial().layout_gap_md())
                    .child(div().flex_1().min_w_0().child(self.left))
                    .child(div().flex_1().min_w_0().child(self.right)),
            )
    }
}

/// Focal figure/chart slide with heading and optional caption inside `SlideFrame`.
#[derive(IntoElement)]
pub struct FigureSlide {
    appearance: Appearance,
    title: SharedString,
    figure: AnyElement,
    caption: Option<SharedString>,
}

impl FigureSlide {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        figure: impl IntoElement,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            figure: figure.into_any_element(),
            caption: None,
        }
    }

    pub fn caption(mut self, caption: impl Into<SharedString>) -> Self {
        self.caption = Some(caption.into());
        self
    }
}

impl RenderOnce for FigureSlide {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut frame = SlideFrame::new(a)
            .child(Heading::new(a, self.title).role(TextRole::Heading))
            .child(div().flex_1().min_w_0().child(self.figure));
        if let Some(caption) = self.caption {
            frame = frame.child(Text::new(a, caption).role(TextRole::Caption).muted(true));
        }
        frame
    }
}

/// Editorial quotation slide with attribution inside `SlideFrame`.
#[derive(IntoElement)]
pub struct QuoteSlide {
    appearance: Appearance,
    quote: SharedString,
    attribution: Option<SharedString>,
}

impl QuoteSlide {
    pub fn new(appearance: &Appearance, quote: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            quote: quote.into(),
            attribution: None,
        }
    }

    pub fn attribution(mut self, attribution: impl Into<SharedString>) -> Self {
        self.attribution = Some(attribution.into());
        self
    }
}

impl RenderOnce for QuoteSlide {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut frame = SlideFrame::new(a)
            .child(Heading::new(a, format!("“{}”", self.quote)).role(TextRole::Title));
        if let Some(attr) = self.attribution {
            frame = frame.child(Text::new(a, format!("— {attr}")).muted(true));
        }
        frame
    }
}

/// Structured bulleted list slide inside `SlideFrame`.
#[derive(IntoElement)]
pub struct BulletsSlide {
    appearance: Appearance,
    title: SharedString,
    items: Vec<SharedString>,
}

impl BulletsSlide {
    pub fn new(
        appearance: &Appearance,
        title: impl Into<SharedString>,
        items: impl IntoIterator<Item = impl Into<SharedString>>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            title: title.into(),
            items: items.into_iter().map(Into::into).collect(),
        }
    }
}

impl RenderOnce for BulletsSlide {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut list = div()
            .flex()
            .flex_col()
            .gap(a.spatial().layout_gap_sm());
        for item in self.items {
            list = list.child(Text::new(a, format!("• {item}")));
        }
        SlideFrame::new(a)
            .child(Heading::new(a, self.title).role(TextRole::Heading))
            .child(list)
    }
}
