use super::{Button, ButtonVariant, Date, DateRange, ToggleGroup, ToggleOption, Tone, feedback, typography::Text};
use crate::{Appearance, ControlSize, Density, Scheme, TextRole, TypeRole as _};
use gpui_kit::{
    AnyElement, App, ClickEvent, ElementId, Entity, FontWeight, InteractiveElement as _,
    IntoElement, ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _,
    Styled, TestSupportExt as _, Window,
    component::{
        Disableable as _, Icon, Sizable as _, Size,
        button::{Button as ActionButton, ButtonVariants as _},
        input::{Input as KitInput, InputState},
    },
    div, prelude::FluentBuilder as _, px, relative, transparent_black,
};
use std::rc::Rc;

/// Canonical single-line text input inheriting ControlSize and Density tokens.
#[derive(IntoElement)]
pub struct Input {
    appearance: Appearance,
    id: ElementId,
    state: Entity<InputState>,
    label: SharedString,
    size: Option<ControlSize>,
    invalid: bool,
    leading: Option<Icon>,
    quiet: bool,
}

impl Input {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        state: &Entity<InputState>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            state: state.clone(),
            label: label.into(),
            size: None,
            invalid: false,
            leading: None,
            quiet: false,
        }
    }

    /// Draws a muted glyph before the text.
    pub fn leading(mut self, icon: Icon) -> Self {
        self.leading = Some(icon);
        self
    }

    /// Drops the box, so the field reads as a line of the panel that holds it.
    pub fn quiet(mut self) -> Self {
        self.quiet = true;
        self
    }

    pub fn size(mut self, size: ControlSize) -> Self {
        self.size = Some(size);
        self
    }

    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
}

impl RenderOnce for Input {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let height = a.control_height(self.size);
        let inset = a.inset_for(self.size);
        let border = if self.invalid {
            a.palette().danger
        } else {
            a.workspace_colors().edge
        };
        let input = KitInput::new(&self.state)
            .id(self.id)
            .aria_label(self.label)
            .with_size(Size::Size(height))
            .w_full()
            .px(inset)
            .py_0()
            .font_family(a.sans_family())
            .type_role(a, a.field_role())
            .bg(if self.quiet { transparent_black() } else { a.palette().canvas.gpui() })
            .border_color(if self.quiet && !self.invalid { transparent_black() } else { border.gpui() })
            .rounded(a.radius())
            .when_some(self.leading, |input, icon| {
                input.prefix(
                    div()
                        .flex_none()
                        .text_color(a.palette().muted.gpui())
                        .child(icon.with_size(a.spatial().icon_size_sm())),
                )
            });
        Styled::h(input, height)
    }
}

/// Multi-line text input surface sharing the Input border, radius, and Density insets.
#[derive(IntoElement)]
pub struct Textarea {
    appearance: Appearance,
    id: ElementId,
    state: Entity<InputState>,
    label: SharedString,
    rows: usize,
    invalid: bool,
}

impl Textarea {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        state: &Entity<InputState>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            state: state.clone(),
            label: label.into(),
            rows: 4,
            invalid: false,
        }
    }

    pub fn rows(mut self, rows: usize) -> Self {
        self.rows = rows.max(2);
        self
    }

    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }
}

impl RenderOnce for Textarea {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let line_h = a.text_line_height(TextRole::Body);
        let height = line_h * (self.rows as f32) + a.spatial().inset_sm() * 2.;
        let border = if self.invalid {
            a.palette().danger
        } else {
            a.workspace_colors().edge
        };
        let input = KitInput::new(&self.state)
            .id(self.id)
            .aria_label(self.label)
            .w_full()
            .p(a.spatial().inset_sm())
            .font_family(a.sans_family())
            .type_role(a, TextRole::Body)
            .bg(a.palette().canvas.gpui())
            .border_color(border.gpui())
            .rounded(a.radius());
        Styled::h(input, height)
    }
}

/// Editing scope for `Form` (`Field` per-field inline edit or `Form` batch edit).
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FormEditMode {
    #[default]
    Field,
    Form,
}

/// Alignment for the built-in `Form` batch-editing action bar.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FormActionsAlign {
    Start,
    #[default]
    End,
}

/// Maximum readable width for fields inside a `Form` while keeping the action bar full-width.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FormMeasure {
    #[default]
    Full,
    Prose,
    Content,
}

/// Vertical form container spacing rows at `layout_gap_md`.
#[derive(IntoElement)]
pub struct Form {
    appearance: Appearance,
    id: Option<ElementId>,
    edit_mode: Option<FormEditMode>,
    editing: bool,
    show_actions: bool,
    actions_align: FormActionsAlign,
    measure: FormMeasure,
    dividers: bool,
    on_edit: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    on_save: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    on_cancel: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    children: crate::Children,
}

impl Form {
    /// Build fields under the form context even when the parent is a sidebar.
    pub fn fields<E: IntoElement>(self, build: impl FnOnce(&Appearance) -> E) -> Self {
        let fields = build(&self.appearance);
        self.child(fields)
    }

    pub fn new(appearance: &Appearance) -> Self {
        Self {
            appearance: appearance.form_controls(),
            id: None,
            edit_mode: None,
            editing: false,
            show_actions: true,
            actions_align: FormActionsAlign::End,
            measure: FormMeasure::Full,
            dividers: false,
            on_edit: None,
            on_save: None,
            on_cancel: None,
            children: crate::Children::new(),
        }
    }

    pub fn id(mut self, id: impl Into<ElementId>) -> Self {
        self.id = Some(id.into());
        self
    }

    pub fn edit_mode(mut self, mode: FormEditMode) -> Self {
        self.edit_mode = Some(mode);
        self
    }

    pub fn editing(mut self, editing: bool) -> Self {
        self.editing = editing;
        self
    }

    pub fn show_actions(mut self, show: bool) -> Self {
        self.show_actions = show;
        self
    }

    pub fn actions_align(mut self, align: FormActionsAlign) -> Self {
        self.actions_align = align;
        self
    }

    pub fn measure(mut self, measure: FormMeasure) -> Self {
        self.measure = measure;
        self
    }

    pub fn dividers(mut self, dividers: bool) -> Self {
        self.dividers = dividers;
        self
    }

    pub fn on_edit(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_edit = Some(Rc::new(handler));
        self
    }

    pub fn on_save(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_save = Some(Rc::new(handler));
        self
    }

    pub fn on_cancel(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_cancel = Some(Rc::new(handler));
        self
    }
}

impl ParentElement for Form {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Form {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let dividers = self.dividers;
        let border_color = a.palette().border.gpui();
        let row_pad = s.inset_md();
        let total = self.children.len();
        let rendered_children: crate::Children = if dividers {
            self.children
                .into_iter()
                .enumerate()
                .map(|(idx, child)| {
                    let mut row = div().w_full().min_w_0().child(child);
                    if idx > 0 {
                        row = row.border_t_1().border_color(border_color).pt(row_pad);
                    }
                    if idx + 1 < total {
                        row = row.pb(row_pad);
                    }
                    row.into_any_element()
                })
                .collect()
        } else {
            self.children
        };

        let field_gap = if dividers { px(0.0) } else { s.layout_gap_md() };
        let mut form = div()
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(s.layout_gap_md());

        form = match self.measure {
            FormMeasure::Full => form.child(
                div()
                    .w_full()
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .gap(field_gap)
                    .children(rendered_children),
            ),
            FormMeasure::Prose => form.child(
                div()
                    .w_full()
                    .max_w(px(624.0))
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .gap(field_gap)
                    .children(rendered_children),
            ),
            FormMeasure::Content => form.child(
                div()
                    .w_full()
                    .max_w(px(768.0))
                    .min_w_0()
                    .flex()
                    .flex_col()
                    .gap(field_gap)
                    .children(rendered_children),
            ),
        };

        if self.edit_mode == Some(FormEditMode::Form) && self.show_actions {
            let base_id = self.id.clone().unwrap_or_else(|| ElementId::Name("form".into()));
            let mut bar = div()
                .w_full()
                .flex()
                .flex_row()
                .items_center()
                .gap(s.gap_sm())
                .px(s.inset_md())
                .py(s.inset_sm())
                .rounded(a.radius())
                .bg(a.palette().sunken.gpui())
                .border_1()
                .border_color(a.palette().border.gpui());
            bar = match self.actions_align {
                FormActionsAlign::Start => bar.justify_start(),
                FormActionsAlign::End => bar.justify_end(),
            };
            if self.editing {
                let mut cancel = Button::new(a, (base_id.clone(), "cancel"), "Cancel")
                    .variant(ButtonVariant::Ghost)
                    .size(ControlSize::Md);
                if let Some(handler) = self.on_cancel {
                    cancel = cancel.on_click(move |ev, win, cx| handler(ev, win, cx));
                }
                let mut save = Button::new(a, (base_id, "save"), "Save changes")
                    .variant(ButtonVariant::Primary)
                    .size(ControlSize::Md);
                if let Some(handler) = self.on_save {
                    save = save.on_click(move |ev, win, cx| handler(ev, win, cx));
                }
                bar = bar.child(cancel).child(save);
            } else {
                let mut edit = Button::new(a, (base_id, "edit"), "Edit")
                    .icon(Icon::default().path("reddb/icons/pencil.svg"))
                    .variant(ButtonVariant::Secondary)
                    .size(ControlSize::Md);
                if let Some(handler) = self.on_edit {
                    edit = edit.on_click(move |ev, win, cx| handler(ev, win, cx));
                }
                bar = bar.child(edit);
            }
            form = form.child(bar);
        }

        if let Some(id) = self.id {
            form.id(id).test_support().role(Role::Form).into_any_element()
        } else {
            form.into_any_element()
        }
    }
}

/// Presentation style for `InlineEdit` (compact `Text`, `Input`, or click-to-edit closed `Field`).
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum InlineEditPresentation {
    #[default]
    Text,
    Input,
    Field,
}

/// Arrangement of label/description vs value for `InlineEdit`.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum InlineEditLayout {
    #[default]
    Stacked,
    Row,
}

type EditHandler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// Confirmation button style while editing (`Text` Save/Cancel or compact `Icons` ✓/×/🗑).
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum InlineEditActionStyle {
    #[default]
    Text,
    Icons,
}

/// Read-only committed value with explicit Edit mode toggle or click-to-edit closed field (DESIGN.md "Saved and editable values").
#[derive(IntoElement)]
pub struct InlineEdit {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    description: Option<SharedString>,
    value: SharedString,
    empty_label: Option<SharedString>,
    suffix: Option<SharedString>,
    presentation: InlineEditPresentation,
    layout: InlineEditLayout,
    action_style: InlineEditActionStyle,
    clearable: bool,
    editing: bool,
    on_edit: Option<EditHandler>,
    on_save: Option<EditHandler>,
    on_cancel: Option<EditHandler>,
    on_clear: Option<EditHandler>,
    editor: Option<AnyElement>,
}

impl InlineEdit {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        value: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            description: None,
            value: value.into(),
            empty_label: None,
            suffix: None,
            presentation: InlineEditPresentation::Text,
            layout: InlineEditLayout::Stacked,
            action_style: InlineEditActionStyle::Text,
            clearable: false,
            editing: false,
            on_edit: None,
            on_save: None,
            on_cancel: None,
            on_clear: None,
            editor: None,
        }
    }

    pub fn action_style(mut self, style: InlineEditActionStyle) -> Self {
        self.action_style = style;
        self
    }

    pub fn clearable(mut self, clearable: bool) -> Self {
        self.clearable = clearable;
        self
    }

    pub fn on_clear(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_clear = Some(Rc::new(handler));
        self
    }

    pub fn presentation(mut self, presentation: InlineEditPresentation) -> Self {
        self.presentation = presentation;
        self
    }

    pub fn layout(mut self, layout: InlineEditLayout) -> Self {
        self.layout = layout;
        self
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn suffix(mut self, suffix: impl Into<SharedString>) -> Self {
        self.suffix = Some(suffix.into());
        self
    }

    pub fn empty_label(mut self, label: impl Into<SharedString>) -> Self {
        self.empty_label = Some(label.into());
        self
    }

    pub fn editing(mut self, editing: bool) -> Self {
        self.editing = editing;
        self
    }

    pub fn editor(mut self, editor: impl IntoElement) -> Self {
        self.editor = Some(editor.into_any_element());
        self
    }

    pub fn on_edit(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_edit = Some(Rc::new(handler));
        self
    }

    pub fn on_save(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_save = Some(Rc::new(handler));
        self
    }

    pub fn on_cancel(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_cancel = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for InlineEdit {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let palette = a.palette();
        let border_color = palette.border.gpui();
        let hover_bg = palette.hover.gpui();
        let muted_fg = palette.muted.gpui();
        let control = if self.editing {
            let mut row = div()
                .w_full()
                .min_w_0()
                .flex()
                .flex_row()
                .items_center()
                .gap(s.gap_sm());
            if let Some(editor) = self.editor {
                row = row.child(div().flex_1().min_w_0().child(editor));
            }
            let action = |part: &'static str, label: &'static str, glyph: &'static str, handler: Option<EditHandler>| {
                let primary = part == "save";
                let extent = s.control_height_sm().max(s.target_min());
                let mut button = ActionButton::new((self.id.clone(), part))
                    .accessibility_label(format!("{} {}", label, self.label))
                    .with_size(Size::Size(extent))
                    .h(extent)
                    .rounded(a.radius())
                    .disabled(handler.is_none());
                button = if primary {
                    button.primary().bg(palette.primary.gpui()).text_color(palette.on_primary.gpui())
                } else {
                    button.ghost().text_color(palette.ink.gpui())
                };
                button = if self.action_style == InlineEditActionStyle::Icons {
                    button.w(extent).px_0().child(
                        Icon::default().path(glyph).with_size(s.icon_size_sm()),
                    )
                } else {
                    button.px(s.inset_sm()).child(label)
                };
                if let Some(handler) = handler {
                    button = button.on_click(move |ev, win, cx| handler(ev, win, cx));
                }
                button
            };
            row = row
                .child(action("save", "Save", "reddb/icons/check.svg", self.on_save))
                .child(action("cancel", "Cancel", "reddb/icons/x.svg", self.on_cancel));
            if self.clearable {
                row = row.child(action("clear", "Clear", "reddb/icons/trash.svg", self.on_clear));
            }
            row
        } else if self.presentation == InlineEditPresentation::Field {
            let has_edit = self.on_edit.is_some();
            let is_empty = self.value.trim().is_empty();
            let display_text = if is_empty {
                self.empty_label.unwrap_or_else(|| "Not set".into())
            } else {
                self.value
            };
            let accessible = format!("{}\n{}", self.label, display_text);
            let mut trigger = div()
                .w_full()
                .min_w_0()
                .flex()
                .flex_row()
                .items_center()
                .justify_between()
                .gap(s.gap_md())
                .py(s.gap_sm())
                .rounded(a.radius())
                .border_1()
                .border_color(if is_empty && has_edit {
                    border_color
                } else {
                    gpui_kit::transparent_black()
                });
            if is_empty && has_edit {
                trigger = trigger.px(s.inset_sm());
            }
            let mut value_row = div()
                .flex_1()
                .min_w_0()
                .flex()
                .flex_row()
                .items_center()
                .gap(s.gap_sm())
                .child(if is_empty {
                    div()
                        .type_role(a, TextRole::Caption)
                        .text_color(muted_fg)
                        .child(display_text)
                        .into_any_element()
                } else {
                    Text::new(a, display_text).into_any_element()
                });
            if !is_empty {
                if let Some(suffix) = self.suffix {
                    value_row = value_row.child(
                        div()
                            .type_role(a, TextRole::Caption)
                            .text_color(muted_fg)
                            .child(suffix),
                    );
                }
            }
            trigger = trigger.child(value_row);
            if has_edit {
                trigger = trigger.child(
                    Icon::default()
                        .path("reddb/icons/pencil.svg")
                        .with_size(s.icon_size_sm())
                        .text_color(muted_fg),
                );
            }
            let content = if let Some(handler) = self.on_edit {
                let focus = a.workspace_colors().focus.gpui();
                gpui_kit::base::Button::new((self.id.clone(), "trigger"))
                    .accessibility_label(accessible)
                    .w_full()
                    .min_w_0()
                    .min_h(a.control_height(None))
                    .rounded(a.radius())
                    .border_1()
                    .border_color(gpui_kit::transparent_black())
                    .cursor_pointer()
                    .hover(move |style| style.bg(hover_bg).border_color(border_color))
                    .focus_visible(move |style| style.border_color(focus))
                    .on_click(move |ev, win, cx| handler(ev, win, cx))
                    .child(trigger)
                    .into_any_element()
            } else {
                trigger.into_any_element()
            };
            div().w_full().min_w_0().child(content)
        } else {
            let mut edit = Button::new(a, (self.id.clone(), "edit"), "Edit")
                .variant(ButtonVariant::Ghost)
                .size(ControlSize::Sm);
            if let Some(handler) = self.on_edit {
                edit = edit.on_click(move |ev, win, cx| handler(ev, win, cx));
            }
            div()
                .w_full()
                .min_w_0()
                .flex()
                .flex_row()
                .items_center()
                .gap(s.gap_sm())
                .child(div().flex_1().min_w_0().child(Text::new(a, self.value)))
                .child(edit)
        };

        let mut root = div()
            .id(self.id)
            .test_support()
            .role(Role::Group)
            .aria_label(self.label.clone())
            .w_full()
            .min_w_0()
            .flex();

        if self.layout == InlineEditLayout::Row {
            let mut meta = div()
                .w(px(220.0))
                .flex_shrink_0()
                .flex()
                .flex_col()
                .gap(s.gap_sm())
                .child(
                    div()
                        .type_role(a, TextRole::Body)
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(palette.ink.gpui())
                        .child(self.label),
                );
            if let Some(desc) = self.description {
                meta = meta.child(
                    div()
                        .type_role(a, TextRole::Caption)
                        .text_color(muted_fg)
                        .child(desc),
                );
            }
            root = root
                .flex_row()
                .items_start()
                .gap(s.gap_lg())
                .child(meta)
                .child(div().flex_1().min_w_0().child(control));
        } else {
            let mut stacked = root.flex_col().gap(s.gap_sm()).child(
                div()
                    .type_role(a, TextRole::Caption)
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(muted_fg)
                    .child(self.label),
            );
            if let Some(desc) = self.description {
                stacked = stacked.child(
                    div()
                        .type_role(a, TextRole::Caption)
                        .text_color(muted_fg)
                        .child(desc),
                );
            }
            root = stacked.child(control);
        }
        root
    }
}

/// Masked secret display with explicit reveal toggle and copy action.
#[derive(IntoElement)]
pub struct SecretValue {
    appearance: Appearance,
    id: ElementId,
    value: SharedString,
    revealed: bool,
    on_toggle: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
    on_copy: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl SecretValue {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        value: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            value: value.into(),
            revealed: false,
            on_toggle: None,
            on_copy: None,
        }
    }

    pub fn revealed(mut self, revealed: bool) -> Self {
        self.revealed = revealed;
        self
    }

    pub fn on_toggle(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_toggle = Some(Rc::new(handler));
        self
    }

    pub fn on_copy(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_copy = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for SecretValue {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let display: SharedString = if self.revealed {
            self.value
        } else {
            "••••••••••••".into()
        };
        let mut toggle = Button::new(
            a,
            (self.id.clone(), "toggle"),
            if self.revealed { "Hide" } else { "Reveal" },
        )
        .variant(ButtonVariant::Ghost)
        .size(ControlSize::Sm);
        if let Some(h) = self.on_toggle {
            toggle = toggle.on_click(move |ev, win, cx| h(ev, win, cx));
        }
        let mut row = div()
            .id(self.id.clone())
            .test_support()
            .w_full()
            .min_w_0()
            .px(s.inset_sm())
            .min_h(s.control_height_md())
            .rounded(a.radius())
            .border_1()
            .border_color(a.workspace_colors().edge.gpui())
            .bg(a.palette().sunken.gpui())
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(div().flex_1().min_w_0().child(Text::new(a, display).role(TextRole::Code)))
            .child(toggle);
        if let Some(copy_handler) = self.on_copy {
            row = row.child(
                Button::new(a, (self.id, "copy"), "Copy")
                    .variant(ButtonVariant::Ghost)
                    .size(ControlSize::Sm)
                    .on_click(move |ev, win, cx| copy_handler(ev, win, cx)),
            );
        }
        row
    }
}

/// Accessible file selection control listing chosen files.
#[derive(IntoElement)]
pub struct FileInput {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    files: Vec<SharedString>,
    on_pick: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl FileInput {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            files: Vec::new(),
            on_pick: None,
        }
    }

    pub fn files(mut self, files: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.files = files.into_iter().map(Into::into).collect();
        self
    }

    pub fn on_pick(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_pick = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for FileInput {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut pick = Button::new(a, (self.id.clone(), "pick"), self.label)
            .variant(ButtonVariant::Secondary);
        if let Some(handler) = self.on_pick {
            pick = pick.on_click(move |ev, win, cx| handler(ev, win, cx));
        }
        let summary: SharedString = if self.files.is_empty() {
            "No file selected".into()
        } else {
            self.files
                .iter()
                .map(SharedString::as_str)
                .collect::<Vec<_>>()
                .join(", ")
                .into()
        };
        div()
            .id(self.id)
            .test_support()
            .w_full()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(s.gap_sm())
            .child(
                div()
                    .w_full()
                    .min_w_0()
                    .p(s.inset_sm())
                    .rounded(a.radius())
                    .border_1()
                    .border_color(a.workspace_colors().edge.gpui())
                    .flex()
                    .child(pick),
            )
            // The chosen files read on their own line, as on the web.
            .child(Text::new(a, summary).muted(true))
    }
}

/// Country code badge paired with a phone number field.
#[derive(IntoElement)]
pub struct PhoneInput {
    appearance: Appearance,
    id: ElementId,
    dial_code: SharedString,
    value: SharedString,
}

impl PhoneInput {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        dial_code: impl Into<SharedString>,
        value: impl Into<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            dial_code: dial_code.into(),
            value: value.into(),
        }
    }
}

impl RenderOnce for PhoneInput {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .id(self.id)
            .test_support()
            .min_h(s.control_height_md())
            .px(s.inset_sm())
            .rounded(a.radius())
            .border_1()
            .border_color(a.workspace_colors().edge.gpui())
            .bg(a.palette().canvas.gpui())
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(Text::new(a, self.dial_code).role(TextRole::Code).muted(true))
            .child(div().w(px(1.)).h(s.icon_size_md()).bg(a.palette().border.gpui()))
            .child(Text::new(a, self.value).role(TextRole::Code))
    }
}

/// Segmented N-character one-time verification code input display.
#[derive(IntoElement)]
pub struct OneTimeCodeInput {
    appearance: Appearance,
    id: ElementId,
    length: usize,
    value: SharedString,
}

impl OneTimeCodeInput {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, length: usize) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            length: length.clamp(4, 12),
            value: SharedString::default(),
        }
    }

    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = value.into();
        self
    }
}

impl RenderOnce for OneTimeCodeInput {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let chars: Vec<char> = self.value.chars().collect();
        let mut row = div()
            .id(self.id)
            .test_support()
            .role(Role::Group)
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm());
        for i in 0..self.length {
            let ch = chars.get(i).map(|c| c.to_string()).unwrap_or_default();
            row = row.child(
                div()
                    .w(s.control_height_md())
                    .h(s.control_height_md())
                    .rounded(a.radius())
                    .border_1()
                    .border_color(a.workspace_colors().edge.gpui())
                    .bg(a.palette().canvas.gpui())
                    .flex()
                    .items_center()
                    .justify_center()
                    .child(Text::new(a, ch).role(TextRole::Code).medium(true)),
            );
        }
        row
    }
}

/// Segmented ISO civil date field (YYYY-MM-DD) sharing Base `Date`.
#[derive(IntoElement)]
pub struct DateField {
    appearance: Appearance,
    id: ElementId,
    value: Option<Date>,
}

impl DateField {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, value: Option<Date>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            value,
        }
    }
}

impl RenderOnce for DateField {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let text: SharedString = self
            .value
            .map(|d| format!("{:04}-{:02}-{:02}", d.year(), d.month(), d.day()).into())
            .unwrap_or_else(|| "YYYY-MM-DD".into());
        div()
            .id(self.id)
            .test_support()
            .min_h(s.control_height_md())
            .px(s.inset_sm())
            .rounded(a.radius())
            .border_1()
            .border_color(a.workspace_colors().edge.gpui())
            .bg(a.palette().canvas.gpui())
            .flex()
            .items_center()
            .child(Text::new(a, text).role(TextRole::Code).muted(self.value.is_none()))
    }
}

/// Paired start and end `DateField` for civil date ranges.
#[derive(IntoElement)]
pub struct DateRangeField {
    appearance: Appearance,
    id: ElementId,
    range: DateRange,
}

impl DateRangeField {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, range: DateRange) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            range,
        }
    }
}

impl RenderOnce for DateRangeField {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Group)
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(DateField::new(a, (self.id.clone(), "start"), self.range.start))
            .child(Text::new(a, "–").muted(true))
            .child(DateField::new(a, (self.id, "end"), self.range.end))
    }
}

/// Segmented HH:MM time field respecting Density control heights.
#[derive(IntoElement)]
pub struct TimeField {
    appearance: Appearance,
    id: ElementId,
    hour: u8,
    minute: u8,
}

impl TimeField {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, hour: u8, minute: u8) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            hour: hour.min(23),
            minute: minute.min(59),
        }
    }
}

impl RenderOnce for TimeField {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let text: SharedString = format!("{:02}:{:02}", self.hour, self.minute).into();
        div()
            .id(self.id)
            .test_support()
            .min_h(s.control_height_md())
            .px(s.inset_sm())
            .rounded(a.radius())
            .border_1()
            .border_color(a.workspace_colors().edge.gpui())
            .bg(a.palette().canvas.gpui())
            .flex()
            .items_center()
            .child(Text::new(a, text).role(TextRole::Code))
    }
}

/// Paired start and end `TimeField` for time windows.
#[derive(IntoElement)]
pub struct TimeRangeField {
    appearance: Appearance,
    id: ElementId,
    start: (u8, u8),
    end: (u8, u8),
}

impl TimeRangeField {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        start: (u8, u8),
        end: (u8, u8),
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            start,
            end,
        }
    }
}

impl RenderOnce for TimeRangeField {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Group)
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_sm())
            .child(TimeField::new(a, (self.id.clone(), "start"), self.start.0, self.start.1))
            .child(Text::new(a, "–").muted(true))
            .child(TimeField::new(a, (self.id, "end"), self.end.0, self.end.1))
    }
}

/// Discrete 1..=max star rating control with accessible value label.
#[derive(IntoElement)]
pub struct Rating {
    appearance: Appearance,
    id: ElementId,
    value: u8,
    max: u8,
}

impl Rating {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, value: u8) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            value,
            max: 5,
        }
    }

    pub fn max(mut self, max: u8) -> Self {
        self.max = max.clamp(1, 10);
        self
    }
}

impl RenderOnce for Rating {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let value = self.value.min(self.max);
        let mut row = div()
            .id(self.id)
            .test_support()
            .aria_label(format!("{value} of {}", self.max))
            .flex()
            .flex_row()
            .items_center()
            .gap(a.spatial().gap_sm());
        for i in 1..=self.max {
            let filled = i <= value;
            row = row.child(
                a.text(TextRole::Body)
                    .text_color(if filled {
                        a.palette().ink.gpui()
                    } else {
                        a.palette().muted.gpui()
                    })
                    .child(if filled { "★" } else { "☆" }),
            );
        }
        row
    }
}

/// Dual-list source/target item transfer control.
#[derive(IntoElement)]
pub struct Transfer {
    appearance: Appearance,
    id: ElementId,
    source_title: SharedString,
    target_title: SharedString,
    source: Vec<SharedString>,
    target: Vec<SharedString>,
}

impl Transfer {
    pub fn new(
        appearance: &Appearance,
        id: impl Into<ElementId>,
        source: Vec<SharedString>,
        target: Vec<SharedString>,
    ) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            source_title: "Available".into(),
            target_title: "Selected".into(),
            source,
            target,
        }
    }

    pub fn titles(
        mut self,
        source: impl Into<SharedString>,
        target: impl Into<SharedString>,
    ) -> Self {
        self.source_title = source.into();
        self.target_title = target.into();
        self
    }
}

impl RenderOnce for Transfer {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let pane = |title: SharedString, items: Vec<SharedString>| {
            let mut list = div()
                .flex_1()
                .min_w_0()
                .rounded(a.panel_radius())
                .border_1()
                .border_color(p.border.gpui())
                .bg(p.raised.gpui())
                .p(s.inset_sm())
                .flex()
                .flex_col()
                .gap(s.gap_sm())
                .child(
                    a.text(a.label_role())
                        .font_weight(FontWeight::MEDIUM)
                        .child(title),
                );
            for item in items {
                list = list.child(Text::new(a, item).role(TextRole::Caption));
            }
            list
        };
        div()
            .id(self.id)
            .test_support()
            .role(Role::Group)
            .w_full()
            .min_w_0()
            .flex()
            .flex_row()
            .gap(s.gap_md())
            .child(pane(self.source_title, self.source))
            .child(pane(self.target_title, self.target))
    }
}

/// Real-time or static audio level meter bar with semantic threshold tones.
#[derive(IntoElement)]
pub struct AudioMeter {
    appearance: Appearance,
    id: ElementId,
    level: f32,
    label: SharedString,
}

impl AudioMeter {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, level: f32) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            level: if level.is_finite() { level.clamp(0., 1.) } else { 0. },
            label: "Audio level".into(),
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }
}

impl RenderOnce for AudioMeter {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let tone = if self.level >= 0.9 {
            Tone::Danger
        } else if self.level >= 0.7 {
            Tone::Warning
        } else {
            Tone::Success
        };
        let fill = feedback::colors(a, tone).foreground.gpui();
        div()
            .id(self.id)
            .test_support()
            .aria_label(self.label)
            .w_full()
            .h(px(8.))
            .rounded(px(9999.))
            .overflow_hidden()
            .bg(a.palette().sunken.gpui())
            .child(div().h_full().w(relative(self.level)).bg(fill))
    }
}

/// Microphone capture toggle paired with live `AudioMeter` and status text.
#[derive(IntoElement)]
pub struct VoiceInput {
    appearance: Appearance,
    id: ElementId,
    recording: bool,
    level: f32,
    on_toggle: Option<Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>>,
}

impl VoiceInput {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>, recording: bool) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            recording,
            level: 0.,
            on_toggle: None,
        }
    }

    pub fn level(mut self, level: f32) -> Self {
        self.level = level;
        self
    }

    pub fn on_toggle(mut self, handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static) -> Self {
        self.on_toggle = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for VoiceInput {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let mut toggle = Button::new(
            a,
            (self.id.clone(), "mic"),
            if self.recording { "Stop recording" } else { "Start recording" },
        )
        .variant(if self.recording {
            ButtonVariant::Primary
        } else {
            ButtonVariant::Secondary
        })
        .tone(if self.recording { Tone::Danger } else { Tone::Neutral });
        if let Some(handler) = self.on_toggle {
            toggle = toggle.on_click(move |ev, win, cx| handler(ev, win, cx));
        }
        div()
            .id(self.id.clone())
            .test_support()
            .w_full()
            .min_w_0()
            .flex()
            .flex_row()
            .items_center()
            .gap(s.gap_md())
            .child(toggle)
            .child(div().flex_1().min_w_0().child(AudioMeter::new(a, (self.id, "meter"), self.level)))
    }
}

/// Inline Color Scheme and Density switcher bound directly to `Appearance`.
#[derive(IntoElement)]
pub struct AppearanceSwitch {
    appearance: Appearance,
    id: ElementId,
    on_scheme: Option<Rc<dyn Fn(Scheme, &mut Window, &mut App)>>,
    on_density: Option<Rc<dyn Fn(Density, &mut Window, &mut App)>>,
}

impl AppearanceSwitch {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            on_scheme: None,
            on_density: None,
        }
    }

    pub fn on_scheme(mut self, handler: impl Fn(Scheme, &mut Window, &mut App) + 'static) -> Self {
        self.on_scheme = Some(Rc::new(handler));
        self
    }

    pub fn on_density(mut self, handler: impl Fn(Density, &mut Window, &mut App) + 'static) -> Self {
        self.on_density = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for AppearanceSwitch {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spatial();
        let active_scheme = a.scheme();
        let active_density = a.density();

        let mut row = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Group)
            .aria_label("Appearance")
            .flex()
            .flex_wrap()
            .items_center()
            .gap(s.gap_sm());

        let mut schemes = ToggleGroup::new(
            a,
            (self.id.clone(), "scheme"),
            "Esquema de cores",
            Scheme::ALL.map(|scheme| ToggleOption::new(scheme.key(), scheme.label())),
        )
        .option_parent(self.id.clone())
        .size(ControlSize::Sm)
        .label_hidden(true)
        .value(active_scheme.key())
        .disabled(self.on_scheme.is_none());
        if let Some(change) = self.on_scheme {
            schemes = schemes.on_change(move |key, window, cx| {
                if let Some(scheme) = Scheme::ALL.into_iter().find(|s| s.key() == key.as_ref()) {
                    change(scheme, window, cx);
                }
            });
        }
        row = row.child(schemes);

        if let Some(change) = self.on_density {
            row = row.child(
                ToggleGroup::new(
                    a,
                    (self.id.clone(), "density"),
                    "Densidade",
                    Density::ALL.map(|density| ToggleOption::new(density.key(), density.label())),
                )
                .option_parent(self.id)
                .size(ControlSize::Sm)
                .label_hidden(true)
                .value(active_density.key())
                .on_change(move |key, window, cx| {
                    if let Some(density) = Density::ALL.into_iter().find(|d| d.key() == key.as_ref()) {
                        change(density, window, cx);
                    }
                }),
            );
        }
        row
    }
}
