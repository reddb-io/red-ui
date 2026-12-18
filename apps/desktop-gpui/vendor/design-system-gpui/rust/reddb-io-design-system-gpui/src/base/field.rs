use crate::Appearance;
use gpui_kit::{
    AnyElement, App, ElementId, Entity, FocusHandle, Focusable, InteractiveElement as _,
    IntoElement, ParentElement as _, Role, SharedString, StatefulInteractiveElement as _,
    Styled as _, TestSupportExt as _, component::input::InputState, div,
    prelude::FluentBuilder as _,
};

/// Label placement matching Web `FIELD_LAYOUTS = ["stacked", "inline"]`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FieldLayout {
    #[default]
    Stacked,
    Inline,
}

/// A labeled control and feedback. The host owns the value and validation.
pub struct Field {
    pub(super) appearance: Appearance,
    pub(super) id: ElementId,
    label: SharedString,
    help: Option<SharedString>,
    error: Option<SharedString>,
    required: Option<SharedString>,
    layout: FieldLayout,
}

impl Field {
    pub fn new(a: &Appearance, id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            appearance: a.clone(),
            id: id.into(),
            label: label.into(),
            help: None,
            error: None,
            required: None,
            layout: FieldLayout::Stacked,
        }
    }

    /// Chooses stacked (label above control) or inline (control beside label) layout.
    pub fn layout(mut self, layout: FieldLayout) -> Self {
        self.layout = layout;
        self
    }

    /// Supporting text that remains visible when validation adds an error.
    pub fn help(mut self, help: impl Into<SharedString>) -> Self {
        self.help = nonempty(help.into());
        self
    }

    /// An application-supplied validation message, exposed as an accessibility alert.
    pub fn error(mut self, error: impl Into<SharedString>) -> Self {
        self.error = nonempty(error.into());
        self
    }

    /// Marks the label with an asterisk and supplies its localized spoken equivalent.
    pub fn required(mut self, announcement: impl Into<SharedString>) -> Self {
        self.required = nonempty(announcement.into());
        self
    }

    /// True while the application supplies a nonempty validation error.
    pub fn is_invalid(&self) -> bool {
        self.error.is_some()
    }

    pub(super) fn border_color(&self) -> crate::Color {
        if self.is_invalid() {
            self.appearance.palette().danger
        } else {
            self.appearance.workspace_colors().edge
        }
    }

    /// Renders an editable text input using the existing state and appearance.
    pub fn text_input(self, state: &Entity<InputState>, cx: &App) -> AnyElement {
        let input = super::Input::new(&self.appearance, self.id.clone(), state, self.control_label())
            .invalid(self.is_invalid());
        self.control(state.focus_handle(cx), input)
    }

    /// Name for controls whose native adapter only accepts an accessibility label.
    /// Includes requirement and feedback so they are available on keyboard focus.
    pub fn control_label(&self) -> SharedString {
        std::iter::once(&self.label)
            .chain(self.required.iter())
            .chain(self.help.iter())
            .chain(self.error.iter())
            .map(SharedString::as_str)
            .collect::<Vec<_>>()
            .join("\n")
            .into()
    }

    /// Composes a custom control. Give it control_label() and pass its real focus handle.
    pub fn control(
        self,
        focus: impl Into<Option<FocusHandle>>,
        control: impl IntoElement,
    ) -> AnyElement {
        let a = &self.appearance;
        let s = a.spatial();
        let feedback_text = |part: &'static str, text: SharedString, role, color: crate::Color| {
            a.text(a.label_role())
                .id((self.id.clone(), part))
                .test_support()
                .role(role)
                .aria_label(text.clone())
                .text_color(color.gpui())
                .child(text)
        };
        let description = self
            .help
            .iter()
            .chain(self.error.iter())
            .map(SharedString::as_str)
            .collect::<Vec<_>>()
            .join("\n");
        let label_el = a
            .text(a.label_role())
            .id((self.id.clone(), "label"))
            .test_support()
            .child(if self.required.is_some() {
                format!("{} *", self.label).into()
            } else {
                self.label.clone()
            })
            .when_some(focus.into(), |label, focus| {
                label.on_click(move |_, window, cx| focus.focus(window, cx))
            });
        let root = div()
            .id((self.id.clone(), "field"))
            .test_support()
            .role(Role::Group)
            .aria_label(self.label)
            .when(!description.is_empty(), |el| {
                el.aria_description(description)
            })
            .min_w_0()
            .flex()
            .flex_col()
            .gap(s.gap_sm());
        let root = match self.layout {
            FieldLayout::Stacked => root.child(label_el).child(control),
            FieldLayout::Inline => root.child(
                div()
                    .min_w_0()
                    .flex()
                    .flex_row()
                    .items_center()
                    .gap(s.gap_md())
                    .child(control)
                    .child(label_el),
            ),
        };
        root.children(
            self.help
                .map(|text| feedback_text("help", text, Role::Label, a.palette().muted)),
        )
        .children(
            self.error
                .map(|text| feedback_text("error", text, Role::Alert, a.palette().danger)),
        )
        .into_any_element()
    }
}

fn nonempty(text: SharedString) -> Option<SharedString> {
    (!text.trim().is_empty()).then_some(text)
}
