use crate::{Appearance, TextRole, TypeRole as _};
use gpui_kit::{
    AnyElement, App, ElementId, InteractiveElement as _, IntoElement, ParentElement as _,
    RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, component::group_box::GroupBox, div, prelude::FluentBuilder as _,
};

/// State a Fieldset supplies when building its controls.
#[derive(Clone)]
pub struct FieldsetContext {
    disabled: bool,
    has_error: bool,
    description: Option<SharedString>,
}

impl FieldsetContext {
    /// Passes the group-disabled state to a native control.
    pub fn disabled(&self) -> bool {
        self.disabled
    }

    /// Reports that the group has a validation error.
    pub fn has_error(&self) -> bool {
        self.has_error
    }

    /// Supplies the combined help and error to controls that accept a description.
    pub fn description(&self) -> Option<&SharedString> {
        self.description.as_ref()
    }
}

type Controls = Box<dyn FnOnce(FieldsetContext) -> Vec<AnyElement>>;

/// A named group for related controls, with a visible legend and optional feedback.
#[derive(IntoElement)]
pub struct Fieldset {
    appearance: Appearance,
    id: ElementId,
    legend: SharedString,
    help: Option<SharedString>,
    error: Option<SharedString>,
    disabled: bool,
    controls: Option<Controls>,
}

impl Fieldset {
    /// Creates a group whose visible legend is also its accessible name.
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        legend: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            legend: legend.into(),
            help: None,
            error: None,
            disabled: false,
            controls: None,
        }
    }

    /// Shows supplemental help below the controls and includes it in the group description.
    pub fn help(mut self, help: impl Into<SharedString>) -> Self {
        self.help = nonempty(help.into());
        self
    }

    /// Shows a danger-colored validation message with the accessible Alert role.
    pub fn error(mut self, error: impl Into<SharedString>) -> Self {
        self.error = nonempty(error.into());
        self
    }

    /// Dims the legend and passes the disabled state to the control builder.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Builds controls in order. The Fieldset spaces them using the current Density.
    /// Use the provided state to disable or describe each applicable control.
    pub fn controls<E: IntoElement, I: IntoIterator<Item = E>>(
        mut self,
        controls: impl FnOnce(FieldsetContext) -> I + 'static,
    ) -> Self {
        self.controls = Some(Box::new(move |context| {
            controls(context)
                .into_iter()
                .map(IntoElement::into_any_element)
                .collect()
        }));
        self
    }
}

impl RenderOnce for Fieldset {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let appearance = &self.appearance;
        let palette = appearance.palette();
        let gap = appearance.spatial().layout_gap_sm();
        let description = match (&self.help, &self.error) {
            (Some(help), Some(error)) => Some(format!("{help}\n{error}").into()),
            (help, error) => help.clone().or_else(|| error.clone()),
        };
        let context = FieldsetContext {
            disabled: self.disabled,
            has_error: self.error.is_some(),
            description: description.clone(),
        };
        let legend = div()
            .type_role(appearance, appearance.label_role())
            .text_color(
                if self.disabled {
                    palette.muted
                } else {
                    palette.ink
                }
                .gpui(),
            )
            .child(self.legend.clone());
        let body = div()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(gap)
            .children(
                self.controls
                    .map_or_else(Vec::new, |controls| controls(context)),
            )
            .children(self.help.map(|help| {
                appearance
                    .text(TextRole::Caption)
                    .id((self.id.clone(), "help"))
                    .test_support()
                    .role(Role::Label)
                    .aria_label(help.clone())
                    .text_color(palette.muted.gpui())
                    .child(help)
            }))
            .children(self.error.map(|error| {
                appearance
                    .text(TextRole::Caption)
                    .id((self.id.clone(), "error"))
                    .test_support()
                    .role(Role::Alert)
                    .aria_label(error.clone())
                    .text_color(palette.danger.gpui())
                    .child(error)
            }));
        div()
            .id(self.id)
            .test_support()
            .role(Role::Group)
            .aria_label(self.legend)
            .when_some(description, |group, text| group.aria_description(text))
            .w_full()
            .min_w_0()
            .font_family(appearance.sans_family())
            .child(GroupBox::new().min_w_0().gap(gap).title(legend).child(body))
    }
}

fn nonempty(text: SharedString) -> Option<SharedString> {
    (!text.trim().is_empty()).then_some(text)
}
