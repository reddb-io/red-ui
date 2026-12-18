use super::{LoadingIndicator, LoadingIndicatorSize, Tone, feedback};
use crate::{Appearance, ControlSize, Surface, TextRole, specs::card as spec};
use gpui_kit::{
    AnyElement, App, BoxShadow, ElementId, FontWeight, InteractiveElement, IntoElement,
    ParentElement, RenderOnce, SharedString, Styled, TestSupportExt, Window, div, px,
    transparent_black,
};

/// Edge treatment of a Card, matching Web `CardVariant`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum CardVariant {
    #[default]
    Outline,
    Plain,
}

/// Density-owned inset applied to every Card section, matching Web `CardPadding`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum CardPadding {
    None,
    Sm,
    #[default]
    Md,
}

/// Alignment of footer actions inside a Card, matching Web `CardActionsAlign`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum CardActionsAlign {
    Start,
    Center,
    #[default]
    End,
    Between,
}

/// A universal bounded surface whose section spacing follows local Density.
/// Mirrors Web `kits/base/src/Card.svelte` and `kits/base/react/src/Card.tsx`.
#[derive(IntoElement)]
pub struct Card {
    appearance: Appearance,
    id: Option<ElementId>,
    variant: CardVariant,
    tone: Tone,
    padding: CardPadding,
    actions_align: CardActionsAlign,
    raised: bool,
    busy: bool,
    busy_label: SharedString,
    busy_label_hidden: bool,
    title: Option<SharedString>,
    description: Option<SharedString>,
    header: Option<AnyElement>,
    header_actions: Option<AnyElement>,
    footer: Option<AnyElement>,
    children: crate::Children,
}

impl Card {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance
                .with_surface(Surface::Raised)
                .with_control_size(ControlSize::Sm),
            id: None,
            variant: CardVariant::Outline,
            tone: Tone::Neutral,
            padding: CardPadding::Md,
            actions_align: CardActionsAlign::End,
            raised: false,
            busy: false,
            busy_label: "Loading card content".into(),
            busy_label_hidden: false,
            title: None,
            description: None,
            header: None,
            header_actions: None,
            footer: None,
            children: crate::Children::new(),
        }
    }

    /// Returns the Card's chrome-scoped `Appearance` (`Surface::Raised` + `ControlSize::Sm`),
    /// matching Web `CONTROL_SIZE_CONTEXT = "sm"` inside `<Card>`.
    pub fn chrome_appearance(&self) -> Appearance {
        self.appearance.clone()
    }

    pub fn actions_align(mut self, align: CardActionsAlign) -> Self {
        self.actions_align = align;
        self
    }

    pub fn raised(mut self, raised: bool) -> Self {
        self.raised = raised;
        self
    }

    /// Marks the Card as busy while an async save/refresh is in flight.
    pub fn busy(mut self, busy: bool) -> Self {
        self.busy = busy;
        self
    }

    /// Names the work announced while keeping the card content available.
    pub fn busy_label(mut self, label: impl Into<SharedString>) -> Self {
        self.busy_label = label.into();
        self
    }

    /// Hides the visible text but retains the status label for accessibility.
    pub fn busy_label_hidden(mut self, hidden: bool) -> Self {
        self.busy_label_hidden = hidden;
        self
    }

    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = Some(id.into());
        self
    }

    pub fn variant(mut self, variant: CardVariant) -> Self {
        self.variant = variant;
        self
    }

    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    pub fn padding(mut self, padding: CardPadding) -> Self {
        self.padding = padding;
        self
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn header(mut self, header: impl IntoElement) -> Self {
        self.header = Some(header.into_any_element());
        self
    }

    pub fn header_actions(mut self, actions: impl IntoElement) -> Self {
        self.header_actions = Some(actions.into_any_element());
        self
    }

    /// Builds header actions with the Card's compact `ControlSize::Sm` chrome appearance.
    pub fn header_actions_with<E: IntoElement>(
        mut self,
        build: impl FnOnce(&Appearance) -> E,
    ) -> Self {
        let chrome = self.appearance.clone();
        self.header_actions = Some(build(&chrome).into_any_element());
        self
    }

    pub fn footer(mut self, footer: impl IntoElement) -> Self {
        self.footer = Some(footer.into_any_element());
        self
    }

    /// Builds footer actions with the Card's compact `ControlSize::Sm` chrome appearance.
    pub fn footer_with<E: IntoElement>(
        mut self,
        build: impl FnOnce(&Appearance) -> E,
    ) -> Self {
        let chrome = self.appearance.clone();
        self.footer = Some(build(&chrome).into_any_element());
        self
    }
}

impl ParentElement for Card {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Card {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance.for_app(cx);
        let s = a.spatial();
        let palette = a.palette();
        let slots = spec::resolve(spec::Props {
            padding: match self.padding {
                CardPadding::None => spec::Padding::None,
                CardPadding::Sm => spec::Padding::Sm,
                CardPadding::Md => spec::Padding::Md,
            },
            variant: match self.variant {
                CardVariant::Outline => spec::Variant::Outline,
                CardVariant::Plain => spec::Variant::Plain,
            },
        });
        let (bg, fg, desc_fg, border) = match self.tone {
            Tone::Neutral => (
                palette.raised.gpui(),
                palette.ink.gpui(),
                palette.muted.gpui(),
                palette.border.gpui(),
            ),
            tone => {
                let c = feedback::colors(a, tone);
                (
                    c.surface.gpui(),
                    c.foreground.gpui(),
                    c.foreground.gpui(),
                    c.border.gpui(),
                )
            }
        };
        let divider = match self.variant {
            CardVariant::Outline => border,
            CardVariant::Plain => transparent_black(),
        };

        let mut root = super::motion::with_hover_lift(
            slots
                .root
                .apply(div(), a)
                .border_color(divider)
                .bg(bg)
                .text_color(fg),
            a,
            !self.raised,
        );
        if self.raised {
            let shadow_color = palette.scrim.unwrap_or(palette.ink).gpui().opacity(0.14);
            root = root.shadow(vec![
                BoxShadow::new(px(0.), px(2.), shadow_color).blur_radius(px(8.)),
            ]);
        }

        let chrome_bg = match (self.variant, self.tone) {
            (CardVariant::Outline, Tone::Neutral) => palette.sunken.gpui(),
            _ => bg,
        };

        if self.header.is_some()
            || self.header_actions.is_some()
            || self.title.is_some()
            || self.description.is_some()
        {
            let mut header_box = slots
                .header
                .apply(div(), a)
                .bg(chrome_bg)
                .border_b_1()
                .border_color(divider);
            if let Some(custom) = self.header {
                header_box = header_box.child(custom);
            } else if let Some(actions) = self.header_actions {
                let mut meta = div().flex_1().min_w_0().flex().flex_col().gap(s.gap_sm());
                if let Some(title) = self.title {
                    meta = meta.child(
                        a.text(TextRole::Heading)
                            .font_weight(FontWeight::BOLD)
                            .text_color(fg)
                            .child(title),
                    );
                }
                if let Some(description) = self.description {
                    meta = meta.child(
                        a.text(TextRole::Caption)
                            .text_color(desc_fg)
                            .child(description),
                    );
                }
                header_box = header_box.child(
                    div()
                        .flex()
                        .flex_wrap()
                        .items_start()
                        .justify_between()
                        .gap(s.gap_md())
                        .child(meta)
                        .child(div().flex_shrink_0().child(actions)),
                );
            } else {
                if let Some(title) = self.title {
                    header_box = header_box.child(
                        a.text(TextRole::Heading)
                            .font_weight(FontWeight::BOLD)
                            .text_color(fg)
                            .child(title),
                    );
                }
                if let Some(description) = self.description {
                    header_box = header_box.child(
                        a.text(TextRole::Caption)
                            .text_color(desc_fg)
                            .child(description),
                    );
                }
            }
            root = root.child(header_box);
        }

        let mut body = slots.body.apply(div(), a).flex_1();
        if self.busy {
            let id = self.id.clone().unwrap_or_else(|| "card".into());
            body = body.child(
                div().mb(a.spatial().gap_sm()).child(
                    LoadingIndicator::new(a, (id, "busy"), self.busy_label)
                        .size(LoadingIndicatorSize::Small)
                        .label_hidden(self.busy_label_hidden),
                ),
            );
        }
        root = root.child(body.children(self.children));

        if let Some(footer) = self.footer {
            let mut footer_box = slots
                .footer
                .apply(div(), a)
                .bg(chrome_bg)
                .border_t_1()
                .border_color(divider);
            footer_box = match self.actions_align {
                CardActionsAlign::Start => footer_box.justify_start(),
                CardActionsAlign::Center => footer_box.justify_center(),
                CardActionsAlign::End => footer_box.justify_end(),
                CardActionsAlign::Between => footer_box.justify_between(),
            };
            root = root.child(footer_box.child(footer));
        }

        if let Some(id) = self.id {
            root.id(id).test_support().into_any_element()
        } else {
            root.into_any_element()
        }
    }
}
