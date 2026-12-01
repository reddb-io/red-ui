use super::label_size;
use crate::{Appearance, IconName, TextRole};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement, RenderOnce,
    Role, SharedString, StatefulInteractiveElement as _, Styled as _, TestSupportExt as _, Window,
    component::empty::{
        Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle,
    },
    div,
    prelude::FluentBuilder as _,
    transparent_black,
};

/// The typographic emphasis and spacing of the empty region.
#[derive(Clone, Copy, Default)]
pub enum EmptyStateSize {
    Small,
    #[default]
    Medium,
}

/// A named empty region with an explanation and application-owned actions.
#[derive(IntoElement)]
pub struct EmptyState {
    appearance: Appearance,
    id: ElementId,
    title: SharedString,
    description: Option<SharedString>,
    hint: Option<SharedString>,
    icon: Option<IconName>,
    actions: Vec<AnyElement>,
    size: EmptyStateSize,
    bordered: bool,
}

impl EmptyState {
    /// Creates a medium empty region with a dashed boundary.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            title: title.into(),
            description: None,
            hint: None,
            icon: None,
            actions: Vec::new(),
            size: EmptyStateSize::default(),
            bordered: true,
        }
    }

    /// Explains why the region is empty or how to fill it.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Adds a literal command, path or key.
    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = Some(hint.into());
        self
    }

    /// Adds a decorative icon from the RedDB Base set.
    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Appends an application-owned action to the centered row.
    pub fn action(mut self, action: impl IntoElement) -> Self {
        self.actions.push(action.into_any_element());
        self
    }

    /// Sets the typographic size.
    pub fn size(mut self, size: EmptyStateSize) -> Self {
        self.size = size;
        self
    }

    /// Sets whether to paint the dashed boundary.
    pub fn bordered(mut self, bordered: bool) -> Self {
        self.bordered = bordered;
        self
    }
}

impl RenderOnce for EmptyState {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let spacing = appearance.spacing();
        let palette = appearance.palette();
        let rule = appearance
            .system
            .tokens
            .measure_colors(appearance.scheme())
            .muted_surface
            .gpui();
        let mute = palette.muted.gpui();
        let (heading, body, inset, gap) = match self.size {
            EmptyStateSize::Small => (
                label_size(appearance),
                TextRole::Caption,
                spacing.cell_inset(),
                spacing.gap(),
            ),
            EmptyStateSize::Medium => (
                appearance.text_size(TextRole::Heading),
                TextRole::Body,
                spacing.section_inset(),
                spacing.layout_gap(),
            ),
        };
        let title = EmptyTitle::new()
            .text_size(heading)
            .child(self.title.clone());
        let header = EmptyHeader::new()
            .gap(spacing.gap())
            .title(title)
            .when_some(self.icon, |header, icon| {
                let glyph = appearance
                    .system
                    .tokens
                    .choice_spacing(appearance.density())
                    .glyph;
                header.media(
                    EmptyMedia::new()
                        .text_color(mute)
                        .child(icon.render(gpui_kit::px(glyph))),
                )
            })
            .when_some(self.description.clone(), |header, description| {
                header.description(
                    EmptyDescription::new()
                        .text_size(appearance.text_size(body))
                        .child(description),
                )
            });
        let content = Empty::new()
            .flex_none()
            .px(inset)
            .py(spacing.section_inset())
            .gap(gap)
            .rounded(appearance.panel_radius())
            .border_1()
            .border_color(if self.bordered {
                rule
            } else {
                transparent_black()
            })
            .text_color(palette.ink.gpui())
            .font_family(appearance.sans_family())
            .header(header)
            .when(!self.actions.is_empty() || self.hint.is_some(), |empty| {
                let content = EmptyContent::new()
                    .gap(spacing.gap())
                    .when_some(self.hint, |content, hint| {
                        content.child(
                            appearance
                                .text(TextRole::Code)
                                .max_w_full()
                                .whitespace_normal()
                                .px(appearance.control_inset())
                                .rounded(appearance.radius())
                                .border_1()
                                .border_color(rule)
                                .text_color(mute)
                                .child(hint),
                        )
                    })
                    .when(!self.actions.is_empty(), |content| {
                        content.child(
                            div()
                                .flex()
                                .flex_wrap()
                                .justify_center()
                                .gap(spacing.gap())
                                .children(self.actions),
                        )
                    });
                empty.content(content)
            });
        div()
            .id(self.id)
            .test_support()
            .role(Role::Region)
            .aria_label(self.title)
            .when_some(self.description, |region, description| {
                region.aria_description(description)
            })
            .w_full()
            .min_w_0()
            .child(content)
    }
}
