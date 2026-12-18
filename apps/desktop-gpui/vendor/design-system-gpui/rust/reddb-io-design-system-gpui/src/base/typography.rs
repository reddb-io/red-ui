use crate::{
    Appearance, TextRole,
    specs::{heading, text},
};
use gpui_kit::{
    AnyElement, App, ElementId, FontWeight, InteractiveElement as _, IntoElement, ParentElement,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div, px,
};

/// Semantic reading width matching Web `Prose` and `Container` measures.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Measure {
    #[default]
    Prose,
    Content,
    Wide,
    Full,
}

impl Measure {
    pub(crate) fn max_width(self) -> Option<gpui_kit::Pixels> {
        match self {
            Self::Prose => Some(px(624.)),
            Self::Content => Some(px(768.)),
            Self::Wide => Some(px(1280.)),
            Self::Full => None,
        }
    }
}

/// Document heading with independent outline `level` (1..=6) and visual `TextRole`.
#[derive(IntoElement)]
pub struct Heading {
    appearance: Appearance,
    id: Option<ElementId>,
    text: SharedString,
    level: u8,
    role: Option<TextRole>,
    muted: bool,
}

impl Heading {
    pub fn new(appearance: &Appearance, text: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: None,
            text: text.into(),
            level: 2,
            role: None,
            muted: false,
        }
    }

    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = Some(id.into());
        self
    }

    pub fn level(mut self, level: u8) -> Self {
        self.level = level.clamp(1, 6);
        self
    }

    pub fn role(mut self, role: TextRole) -> Self {
        self.role = Some(role);
        self
    }

    pub fn muted(mut self, muted: bool) -> Self {
        self.muted = muted;
        self
    }

    fn resolved_role(&self) -> TextRole {
        self.role.unwrap_or(if self.level == 1 {
            TextRole::Title
        } else {
            TextRole::Heading
        })
    }
}

impl RenderOnce for Heading {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let role = self.resolved_role();
        let mut el = match role {
            TextRole::Title | TextRole::Heading => {
                let visual = if matches!(role, TextRole::Title) {
                    heading::Role::Title
                } else {
                    heading::Role::Heading
                };
                heading::resolve(heading::Props { role: visual })
                    .root
                    .apply(a.text(role), a)
            }
            _ => a.text(role).text_color(a.palette().ink.gpui()),
        };
        if self.muted {
            el = el.text_color(a.palette().muted.gpui());
        }
        let el = el.font_family(a.sans_family()).child(self.text);
        if let Some(id) = self.id {
            el.id(id)
                .test_support()
                .role(Role::Heading)
                .aria_level(self.level as usize)
                .into_any_element()
        } else {
            el.into_any_element()
        }
    }
}

/// Body or caption text bound to Theme type roles.
#[derive(IntoElement)]
pub struct Text {
    appearance: Appearance,
    id: Option<ElementId>,
    content: SharedString,
    role: TextRole,
    muted: Option<bool>,
    medium: bool,
}

impl Text {
    pub fn new(appearance: &Appearance, content: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: None,
            content: content.into(),
            role: TextRole::Body,
            muted: None,
            medium: false,
        }
    }

    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = Some(id.into());
        self
    }

    pub fn role(mut self, role: TextRole) -> Self {
        self.role = role;
        self
    }

    pub fn muted(mut self, muted: bool) -> Self {
        self.muted = Some(muted);
        self
    }

    pub fn medium(mut self, medium: bool) -> Self {
        self.medium = medium;
        self
    }

    fn resolved_ink(&self) -> text::Ink {
        if self.muted.unwrap_or(matches!(self.role, TextRole::Caption)) {
            text::Ink::Muted
        } else {
            text::Ink::Default
        }
    }
}

impl RenderOnce for Text {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let ink = self.resolved_ink();
        let role = match self.role {
            TextRole::Body => Some(text::Role::Body),
            TextRole::Caption => Some(text::Role::Caption),
            TextRole::Code => Some(text::Role::Code),
            // Existing native consumers can also request heading typography on body copy.
            TextRole::Label | TextRole::Heading | TextRole::Title => None,
        };
        let mut el = if let Some(role) = role {
            text::resolve(text::Props { ink, role })
                .root
                .apply(div(), a)
        } else {
            let palette = a.palette();
            a.text(self.role).text_color(match ink {
                text::Ink::Muted => palette.muted.gpui(),
                text::Ink::Default => palette.ink.gpui(),
            })
        }
        .font_family(if matches!(self.role, TextRole::Code) {
            a.mono_family()
        } else {
            a.sans_family()
        })
        .child(self.content);
        if self.medium {
            el = el.font_weight(FontWeight::MEDIUM);
        }
        if let Some(id) = self.id {
            el.id(id).test_support().into_any_element()
        } else {
            el.into_any_element()
        }
    }
}

/// Uppercase muted micro-label above a section or title.
#[derive(IntoElement)]
pub struct Eyebrow {
    appearance: Appearance,
    text: SharedString,
}

impl Eyebrow {
    pub fn new(appearance: &Appearance, text: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            text: text.into(),
        }
    }
}

impl RenderOnce for Eyebrow {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        a.text(TextRole::Caption)
            .font_family(a.sans_family())
            .font_weight(FontWeight::MEDIUM)
            .text_color(a.palette().muted.gpui())
            .child(self.text.to_uppercase())
    }
}

/// Form control label rendered in the canonical `label` type role.
#[derive(IntoElement)]
pub struct Label {
    appearance: Appearance,
    text: SharedString,
    required: bool,
    disabled: bool,
}

impl Label {
    pub fn new(appearance: &Appearance, text: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            text: text.into(),
            required: false,
            disabled: false,
        }
    }

    pub fn required(mut self, required: bool) -> Self {
        self.required = required;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for Label {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let color = if self.disabled {
            a.palette().muted
        } else {
            a.palette().ink
        };
        let label = if self.required {
            format!("{} *", self.text)
        } else {
            self.text.to_string()
        };
        a.text(a.label_role())
            .font_family(a.sans_family())
            .font_weight(FontWeight::MEDIUM)
            .text_color(color.gpui())
            .child(label)
    }
}

/// Document reading container with measure width and layout-tier vertical rhythm.
#[derive(IntoElement)]
pub struct Prose {
    appearance: Appearance,
    measure: Measure,
    children: crate::Children,
}

impl Prose {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            measure: Measure::Prose,
            children: crate::Children::new(),
        }
    }

    pub fn measure(mut self, measure: Measure) -> Self {
        self.measure = measure;
        self
    }
}

impl ParentElement for Prose {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Prose {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let mut el = a
            .text(TextRole::Body)
            .font_family(a.sans_family())
            .text_color(a.palette().ink.gpui())
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(a.spatial().layout_gap_sm())
            .children(self.children);
        if let Some(max_w) = self.measure.max_width() {
            el = el.max_w(max_w);
        }
        el
    }
}

/// Section header band pairing optional eyebrow, title, description, and trailing actions.
#[derive(IntoElement)]
pub struct SectionHeading {
    appearance: Appearance,
    id: Option<ElementId>,
    title: SharedString,
    eyebrow: Option<SharedString>,
    description: Option<SharedString>,
    actions: crate::Children,
}

impl SectionHeading {
    pub fn new(appearance: &Appearance, title: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: None,
            title: title.into(),
            eyebrow: None,
            description: None,
            actions: crate::Children::new(),
        }
    }

    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = Some(id.into());
        self
    }

    pub fn eyebrow(mut self, eyebrow: impl Into<SharedString>) -> Self {
        self.eyebrow = Some(eyebrow.into());
        self
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.actions.push(action.into_any_element());
        self
    }
}

impl RenderOnce for SectionHeading {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut copy = div().min_w_0().flex_1().flex().flex_col().gap(s.gap_sm());
        if let Some(eyebrow) = self.eyebrow {
            copy = copy.child(Eyebrow::new(a, eyebrow));
        }
        copy = copy.child(Heading::new(a, self.title).role(TextRole::Heading));
        if let Some(desc) = self.description {
            copy = copy.child(Text::new(a, desc).muted(true));
        }

        let mut row = div()
            .w_full()
            .min_w_0()
            .flex()
            .flex_wrap()
            .items_end()
            .justify_between()
            .gap(s.gap_md())
            .pb(s.gap_md())
            .border_b_1()
            .border_color(a.palette().border.gpui())
            .child(copy);

        if !self.actions.is_empty() {
            row = row.child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_center()
                    .gap(s.gap_sm())
                    .children(self.actions),
            );
        }

        if let Some(id) = self.id {
            row.id(id).test_support().into_any_element()
        } else {
            row.into_any_element()
        }
    }
}

#[cfg(all(test, feature = "test-support"))]
mod tests {
    use super::*;
    use gpui_kit::{HeadlessAppContext, platform};
    use std::sync::Arc;

    #[test]
    fn outline_and_caption_defaults_yield_to_explicit_overrides_in_either_order() {
        let text = platform::current_platform(true).text_system();
        let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(crate::Assets));
        app.update(|cx| {
            let a = Appearance::initialize(cx, crate::Scheme::Light);
            for level in 1..=6 {
                let heading = Heading::new(&a, "Title").level(level);
                assert_eq!(
                    matches!(heading.resolved_role(), TextRole::Title),
                    level == 1
                );
            }
            for heading in [
                Heading::new(&a, "Title").role(TextRole::Heading).level(1),
                Heading::new(&a, "Title").level(1).role(TextRole::Heading),
            ] {
                assert!(matches!(heading.resolved_role(), TextRole::Heading));
            }
            let caption = || Text::new(&a, "Caption").role(TextRole::Caption);
            assert_eq!(caption().resolved_ink(), text::Ink::Muted);
            assert_eq!(caption().muted(false).resolved_ink(), text::Ink::Default);
            assert_eq!(
                Text::new(&a, "Caption")
                    .muted(false)
                    .role(TextRole::Caption)
                    .resolved_ink(),
                text::Ink::Default
            );
            assert_eq!(
                caption().role(TextRole::Body).resolved_ink(),
                text::Ink::Default
            );
        });
    }
}
