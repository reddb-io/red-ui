use crate::{Appearance, specs::stack as spec};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce,
    TestSupportExt, Window, div,
};

/// Main-axis direction of a Stack, matching Web `StackDirection`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum StackDirection {
    #[default]
    Column,
    Row,
}

/// Token-backed gap between Stack children across all Density tiers.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum StackGap {
    None,
    Sm,
    Md,
    Lg,
    LayoutSm,
    #[default]
    LayoutMd,
    LayoutLg,
    Section,
}

/// Cross-axis alignment of Stack children, matching Web `StackAlign`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum StackAlign {
    #[default]
    Stretch,
    Start,
    Center,
    End,
}

/// Main-axis distribution of Stack children, matching Web `StackJustify`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum StackJustify {
    #[default]
    Start,
    Center,
    End,
    Between,
}

/// Token-backed flow that inherits the nearest Density scope.
/// Mirrors Web `kits/base/src/Stack.svelte` and `kits/base/react/src/Stack.tsx` 1:1.
#[derive(IntoElement)]
pub struct Stack {
    appearance: Appearance,
    id: Option<ElementId>,
    direction: StackDirection,
    gap: StackGap,
    align: StackAlign,
    justify: StackJustify,
    wrap: bool,
    children: crate::Children,
}

impl Stack {
    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.clone(),
            id: None,
            direction: StackDirection::Column,
            gap: StackGap::LayoutMd,
            align: StackAlign::Stretch,
            justify: StackJustify::Start,
            wrap: false,
            children: crate::Children::new(),
        }
    }

    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = Some(id.into());
        self
    }

    pub fn direction(mut self, direction: StackDirection) -> Self {
        self.direction = direction;
        self
    }

    pub fn row(mut self) -> Self {
        self.direction = StackDirection::Row;
        self
    }

    pub fn gap(mut self, gap: StackGap) -> Self {
        self.gap = gap;
        self
    }

    pub fn align(mut self, align: StackAlign) -> Self {
        self.align = align;
        self
    }

    pub fn justify(mut self, justify: StackJustify) -> Self {
        self.justify = justify;
        self
    }

    pub fn wrap(mut self, wrap: bool) -> Self {
        self.wrap = wrap;
        self
    }
}

impl ParentElement for Stack {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Stack {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let slots = spec::resolve(spec::Props {
            align: match self.align {
                StackAlign::Stretch => spec::Align::Stretch,
                StackAlign::Start => spec::Align::Start,
                StackAlign::Center => spec::Align::Center,
                StackAlign::End => spec::Align::End,
            },
            direction: match self.direction {
                StackDirection::Column => spec::Direction::Column,
                StackDirection::Row => spec::Direction::Row,
            },
            gap: match self.gap {
                StackGap::None => spec::Gap::None,
                StackGap::Sm => spec::Gap::Sm,
                StackGap::Md => spec::Gap::Md,
                StackGap::Lg => spec::Gap::Lg,
                StackGap::LayoutSm => spec::Gap::LayoutSm,
                StackGap::LayoutMd => spec::Gap::LayoutMd,
                StackGap::LayoutLg => spec::Gap::LayoutLg,
                StackGap::Section => spec::Gap::Section,
            },
            justify: match self.justify {
                StackJustify::Start => spec::Justify::Start,
                StackJustify::Center => spec::Justify::Center,
                StackJustify::End => spec::Justify::End,
                StackJustify::Between => spec::Justify::Between,
            },
            wrap: if self.wrap {
                spec::Wrap::True
            } else {
                spec::Wrap::False
            },
        });
        let flow = slots.root.apply(div(), &self.appearance).children(self.children);
        if let Some(id) = self.id {
            flow.id(id).test_support().into_any_element()
        } else {
            flow.into_any_element()
        }
    }
}
