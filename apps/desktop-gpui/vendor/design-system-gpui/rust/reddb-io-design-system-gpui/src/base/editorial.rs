//! Editorial elements share the typography of the surrounding document.
use super::{Disclosure, Tone, feedback::colors};
use crate::{Appearance, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, FontWeight, HighlightStyle, IntoElement, ParentElement as _,
    RenderOnce, SharedString, Styled as _, StyledText, UnderlineStyle, Window,
    base::LogicalStyledExt as _, div, prelude::FluentBuilder as _, px,
};
use std::{ops::Range, rc::Rc};

/// How an inline phrase stands out without changing its type size.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum HighlightVariant {
    #[default]
    Underline,
    Mark,
    Strong,
}

/// One shaped paragraph, with byte ranges derived from complete UTF-8 strings.
#[derive(IntoElement)]
pub struct Highlight {
    appearance: Appearance,
    text: String,
    ranges: Vec<(Range<usize>, HighlightVariant, Option<Tone>)>,
}

impl Highlight {
    /// Start with an emphasized phrase. Use paragraph() to start with plain copy.
    pub fn new(a: &Appearance, phrase: impl AsRef<str>) -> Self {
        Self::paragraph(a, "").highlight(phrase)
    }

    /// Start a paragraph with unstyled text.
    pub fn paragraph(a: &Appearance, text: impl AsRef<str>) -> Self {
        Self {
            appearance: a.clone(),
            text: text.as_ref().to_owned(),
            ranges: Vec::new(),
        }
    }

    /// Append another highlighted phrase.
    pub fn highlight(mut self, phrase: impl AsRef<str>) -> Self {
        let start = self.text.len();
        self.text.push_str(phrase.as_ref());
        self.ranges
            .push((start..self.text.len(), HighlightVariant::Underline, None));
        self
    }

    /// Append plain text to the same line flow.
    pub fn plain(mut self, text: impl AsRef<str>) -> Self {
        self.text.push_str(text.as_ref());
        self
    }

    /// Style the last highlighted phrase.
    pub fn variant(mut self, variant: HighlightVariant) -> Self {
        if let Some(last) = self.ranges.last_mut() {
            last.1 = variant;
        }
        self
    }

    /// Override the last highlighted phrase's semantic ink.
    pub fn tone(mut self, tone: Tone) -> Self {
        if let Some(last) = self.ranges.last_mut() {
            last.2 = Some(tone);
        }
        self
    }

    fn style(a: &Appearance, variant: HighlightVariant, tone: Option<Tone>) -> HighlightStyle {
        let tone = tone.unwrap_or(match variant {
            HighlightVariant::Underline => Tone::Info,
            HighlightVariant::Strong => Tone::Neutral,
            HighlightVariant::Mark => Tone::Warning,
        });
        let feedback = colors(a, tone);
        let mut style = HighlightStyle::default();
        match variant {
            HighlightVariant::Underline => {
                style.font_weight = Some(FontWeight::BOLD);
                style.underline = Some(UnderlineStyle {
                    color: Some(if tone == Tone::Neutral {
                        a.palette().muted.gpui()
                    } else {
                        feedback.foreground.gpui()
                    }),
                    thickness: px(2.),
                    wavy: false,
                });
            }
            HighlightVariant::Mark => {
                style.background_color = Some(feedback.surface.gpui());
                style.color = Some(a.palette().ink.gpui());
            }
            HighlightVariant::Strong => {
                style.font_weight = Some(FontWeight::BOLD);
                style.color = Some(feedback.foreground.gpui());
            }
        }
        style
    }
}

impl RenderOnce for Highlight {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        StyledText::new(self.text).with_highlights(
            self.ranges
                .into_iter()
                .filter(|(range, _, _)| !range.is_empty())
                .map(|(range, variant, tone)| {
                    (range, Self::style(&self.appearance, variant, tone))
                }),
        )
    }
}

/// Quoted content with a leading rule. Credit remains outside the quotation.
#[derive(IntoElement)]
pub struct Blockquote {
    id: ElementId,
    appearance: Appearance,
    content: AnyElement,
    attribution: Option<SharedString>,
    cite: Option<SharedString>,
    tone: Tone,
}

impl Blockquote {
    pub fn new(a: &Appearance, id: impl Into<ElementId>, content: impl IntoElement) -> Self {
        Self {
            id: id.into(),
            appearance: a.clone(),
            content: content.into_any_element(),
            attribution: None,
            cite: None,
            tone: Tone::Neutral,
        }
    }
    pub fn attribution(mut self, credit: impl Into<SharedString>) -> Self {
        self.attribution = Some(credit.into());
        self
    }
    /// Attach the source URL to the accessible group.
    pub fn cite(mut self, url: impl Into<SharedString>) -> Self {
        self.cite = Some(url.into());
        self
    }
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
}

impl RenderOnce for Blockquote {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        use gpui_kit::{InteractiveElement as _, StatefulInteractiveElement as _, Role, TestSupportExt as _};
        let a = &self.appearance;
        let palette = a.palette();
        let edge = if self.tone == Tone::Neutral {
            palette.muted
        } else {
            colors(a, self.tone).foreground
        };
        let inset = a.spatial().inset_md();
        a.text(TextRole::Body)
            .min_w_0()
            .flex()
            .flex_col()
            .gap(a.spatial().gap_md())
            .id(self.id).test_support().role(Role::Group)
            .when_some(self.cite, |el, source| el.aria_description(source))
            .child(
                div()
                    .min_w_0()
                    .border_s(px(2.), cx)
                    .border_color(edge.gpui())
                    .ps(inset, cx)
                    .text_color(palette.ink.gpui())
                    .child(self.content),
            )
            .when_some(self.attribution, |el, credit| {
                el.child(
                    a.text(TextRole::Caption)
                        .ps(inset, cx)
                        .text_color(palette.muted.gpui())
                        .child(credit),
                )
            })
    }
}

type Change = Rc<dyn Fn(&bool, &mut Window, &mut App)>;

/// A document note. Static copy is never announced as a live status or an alert.
#[derive(IntoElement)]
pub struct Callout {
    appearance: Appearance,
    id: ElementId,
    body: AnyElement,
    title: Option<SharedString>,
    tone: Tone,
    icon: bool,
    filled: bool,
    rule: bool,
    collapsible: bool,
    open: Option<bool>,
    change: Option<Change>,
}

impl Callout {
    pub fn new(a: &Appearance, id: impl Into<ElementId>, body: impl IntoElement) -> Self {
        Self {
            appearance: a.clone(),
            id: id.into(),
            body: body.into_any_element(),
            title: None,
            tone: Tone::Neutral,
            icon: true,
            filled: true,
            rule: true,
            collapsible: false,
            open: None,
            change: None,
        }
    }
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }
    pub fn icon(mut self, show: bool) -> Self {
        self.icon = show;
        self
    }
    pub fn filled(mut self, show: bool) -> Self {
        self.filled = show;
        self
    }
    pub fn rule(mut self, show: bool) -> Self {
        self.rule = show;
        self
    }
    pub fn collapsible(mut self, enabled: bool) -> Self {
        self.collapsible = enabled;
        self
    }
    pub fn open(mut self, open: bool) -> Self {
        self.open = Some(open);
        self
    }
    pub fn on_open_change(
        mut self,
        change: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.change = Some(Rc::new(change));
        self
    }
    fn label(tone: Tone) -> (&'static str, &'static str) {
        match tone {
            Tone::Neutral => ("Note", "ⓘ"),
            Tone::Success => ("Tip", "✓"),
            Tone::Info => ("Important", "ⓘ"),
            Tone::Warning => ("Warning", "⚠"),
            Tone::Danger => ("Caution", "!"),
        }
    }
}

impl RenderOnce for Callout {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let colors = colors(a, self.tone);
        let (label, icon) = Self::label(self.tone);
        let title = self
            .title
            .filter(|t| !t.trim().is_empty())
            .unwrap_or_else(|| label.into());
        let fg = colors.foreground.gpui();
        let edge = if self.tone == Tone::Neutral {
            a.palette().muted.gpui()
        } else {
            fg
        };
        let content = if self.collapsible {
            Disclosure::new(a, self.id, title)
                .when_some(self.open, |d, value| d.open(value))
                .when_some(self.change, |d, change| {
                    d.on_open_change(move |v, w, cx| change(v, w, cx))
                })
                .content(self.body)
                .into_any_element()
        } else {
            div()
                .flex()
                .flex_col()
                .min_w_0()
                .gap(s.gap_sm())
                .child(
                    div()
                        .text_color(fg)
                        .font_weight(FontWeight::BOLD)
                        .child(title),
                )
                .child(self.body)
                .into_any_element()
        };
        a.text(TextRole::Body)
            .min_w_0()
            .w_full()
            .text_color(a.palette().ink.gpui())
            .flex()
            .flex_row_dir(cx)
            .items_start()
            .gap(s.gap_md())
            .px(s.inset_md())
            .py(s.inset_sm())
            .rounded(a.radius())
            .when(self.filled, |el| el.bg(colors.surface.gpui()))
            .when(self.rule, |el| el.border_s(px(2.), cx).border_color(edge))
            .when(self.icon, |el| {
                el.child(
                    div()
                        .text_color(fg)
                        .font_weight(FontWeight::BOLD)
                        .child(icon),
                )
            })
            .child(div().min_w_0().flex_1().child(content))
    }
}
