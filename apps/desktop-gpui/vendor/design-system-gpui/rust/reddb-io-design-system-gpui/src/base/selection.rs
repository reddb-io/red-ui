use super::label_size;
use crate::{Appearance, Density, IconName, TextRole};
use gpui::{
    AnyElement, App, AppContext as _, Context, Div, ElementId, Entity, FontWeight,
    InteractiveElement as _, IntoElement, ParentElement, RenderOnce, Role, SharedString,
    StatefulInteractiveElement as _, Styled, Subscription, Task, TestSupportExt as _, Window,
    component::{
        IndexPath, Sizable as _, Size,
        searchable_list::{SearchableListDelegate, SearchableListItem, SearchableVec},
        select::{Select as NativeSelect, SelectEvent, SelectState as NativeSelection},
    },
    div,
    prelude::FluentBuilder as _,
    px,
};
use gpui_kit as gpui;
use std::{cell::RefCell, rc::Rc};

/// A choice with a stable value and a visible label.
#[derive(Clone)]
pub struct SelectOption {
    value: SharedString,
    label: SharedString,
    disabled: bool,
}

impl SelectOption {
    /// Creates one enabled choice. Values must be unique within a control.
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            disabled: false,
        }
    }

    /// Shows the choice without allowing it to be selected.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl SearchableListItem for SelectOption {
    type Value = SharedString;

    fn title(&self) -> SharedString {
        self.label.clone()
    }

    fn value(&self) -> &Self::Value {
        &self.value
    }

    fn disabled(&self) -> bool {
        self.disabled
    }
}

struct Options {
    items: SearchableVec<SelectOption>,
    appearance: Rc<RefCell<Appearance>>,
}

impl SearchableListDelegate for Options {
    type Item = SelectOption;

    fn items_count(&self, section: usize) -> usize {
        self.items.items_count(section)
    }

    fn item(&self, ix: IndexPath) -> Option<&Self::Item> {
        self.items.item(ix)
    }

    fn position<V>(&self, value: &V) -> Option<IndexPath>
    where
        Self::Item: SearchableListItem<Value = V>,
        V: PartialEq,
    {
        self.items.position(value)
    }

    fn perform_search(&mut self, query: &str, window: &mut Window, cx: &mut App) -> Task<()> {
        self.items.perform_search(query, window, cx)
    }

    fn render_item(
        &self,
        _: IndexPath,
        item: &Self::Item,
        checked: bool,
        _: &mut Window,
        _: &mut App,
    ) -> Option<AnyElement> {
        let appearance = self.appearance.borrow();
        let spacing = appearance.spacing();
        let choice = appearance
            .system
            .tokens
            .choice_spacing(appearance.density());
        Some(
            div()
                .flex()
                .w_full()
                .min_w_0()
                .min_h(spacing.row())
                .items_center()
                .justify_between()
                .gap(spacing.gap())
                .font_family(appearance.sans_family())
                .text_size(label_size(&appearance))
                .child(
                    div()
                        .truncate()
                        .id(item.value.clone())
                        .role(Role::Label)
                        .aria_value(item.label.clone())
                        .when(checked, |label| label.font_weight(FontWeight::MEDIUM))
                        .child(item.label.clone())
                        .test_support(),
                )
                .when(checked, |row| {
                    row.child(IconName::check(px(choice.glyph)).flex_shrink_0())
                })
                .into_any_element(),
        )
    }
}

/// Persistent selection state for a Select or Combobox.
#[derive(Clone)]
pub struct Selection {
    native: Entity<NativeSelection<Options>>,
    appearance: Rc<RefCell<Appearance>>,
}

impl Selection {
    fn new(
        appearance: &Appearance,
        options: impl IntoIterator<Item = SelectOption>,
        searchable: bool,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        let appearance = Rc::new(RefCell::new(appearance.clone()));
        let delegate = Options {
            items: SearchableVec::new(options.into_iter().collect::<Vec<_>>()),
            appearance: Rc::clone(&appearance),
        };
        let native =
            cx.new(|cx| NativeSelection::new(delegate, None, window, cx).searchable(searchable));
        Self { native, appearance }
    }

    /// Returns the committed value. An empty selection returns None.
    pub fn value<'a>(&self, cx: &'a App) -> Option<&'a SharedString> {
        self.native.read(cx).selected_value()
    }

    /// Selects a value programmatically. An unknown value clears the selection.
    pub fn set_value(&self, value: Option<&str>, window: &mut Window, cx: &mut App) {
        self.native.update(cx, |state, cx| {
            if let Some(value) = value {
                state.set_selected_value(&SharedString::from(value.to_owned()), window, cx);
            } else {
                state.set_selected_index(None, window, cx);
            }
            cx.notify();
        });
    }

    /// Replaces the options and preserves a selected value that still exists.
    pub fn set_options(
        &self,
        options: impl IntoIterator<Item = SelectOption>,
        window: &mut Window,
        cx: &mut App,
    ) {
        self.native.update(cx, |state, cx| {
            state.set_items(
                Options {
                    items: SearchableVec::new(options.into_iter().collect::<Vec<_>>()),
                    appearance: Rc::clone(&self.appearance),
                },
                window,
                cx,
            )
        });
    }

    /// Subscribes to user-confirmed values. Keep the returned subscription in the view.
    pub fn on_change<T: 'static>(
        &self,
        window: &Window,
        cx: &mut Context<T>,
        mut handler: impl FnMut(&mut T, Option<&SharedString>, &mut Window, &mut Context<T>) + 'static,
    ) -> Subscription {
        cx.subscribe_in(&self.native, window, move |view, _, event, window, cx| {
            let SelectEvent::Confirm(value) = event;
            handler(view, value.as_ref(), window, cx);
        })
    }

    fn field(
        &self,
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> SelectionField {
        SelectionField {
            selection: self.clone(),
            appearance: appearance.clone(),
            id: id.into(),
            label: label.into(),
            placeholder: None,
            disabled: false,
        }
    }
}

/// A single-choice control with a keyboard-navigable menu.
pub struct Select(Selection);

impl Select {
    /// Creates persistent state for one Select.
    pub fn new(
        appearance: &Appearance,
        options: impl IntoIterator<Item = SelectOption>,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        Self(Selection::new(appearance, options, false, window, cx))
    }

    /// Exposes the value, option updates and selection events.
    pub fn selection(&self) -> &Selection {
        &self.0
    }

    /// Renders a Select with a visible accessible label and the local appearance.
    pub fn render(
        &self,
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> SelectionField {
        self.0.field(appearance, id, label)
    }
}

/// A single-choice control with a typeahead search field in its popup.
pub struct Combobox(Selection);

impl Combobox {
    /// Creates persistent state for one searchable Combobox.
    pub fn new(
        appearance: &Appearance,
        options: impl IntoIterator<Item = SelectOption>,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        Self(Selection::new(appearance, options, true, window, cx))
    }

    /// Exposes the value, option updates and selection events.
    pub fn selection(&self) -> &Selection {
        &self.0
    }

    /// Renders a Combobox with a visible accessible label and the local appearance.
    pub fn render(
        &self,
        appearance: &Appearance,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
    ) -> SelectionField {
        self.0.field(appearance, id, label)
    }
}

/// A styled Select or Combobox view. Build it from the persistent control in each render.
#[derive(IntoElement)]
pub struct SelectionField {
    selection: Selection,
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    placeholder: Option<SharedString>,
    disabled: bool,
}

impl SelectionField {
    /// Supplies the text shown before a choice is selected.
    pub fn placeholder(mut self, placeholder: impl Into<SharedString>) -> Self {
        self.placeholder = Some(placeholder.into());
        self
    }

    /// Prevents opening or changing the field.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for SelectionField {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        *self.selection.appearance.borrow_mut() = self.appearance.clone();
        let appearance = &self.appearance;
        let spacing = appearance.spacing();
        let palette = appearance.palette();
        let row = spacing.row();
        let popup_size = match appearance.density() {
            Density::Tiny => Size::XSmall,
            Density::Compact => Size::Small,
            Density::Comfortable => Size::Medium,
            Density::Spacious => Size::Large,
        };
        let control = NativeSelect::new(&self.selection.native)
            .id(self.id)
            .accessibility_label(self.label.clone())
            .when_some(self.placeholder, |control, value| {
                control.placeholder(value)
            })
            .disabled(self.disabled)
            .with_size(popup_size)
            .menu_max_h(row * 8.)
            .h(row)
            .px(appearance.control_inset())
            .py_0()
            .rounded(appearance.radius())
            .border_color(appearance.workspace_colors().edge.gpui())
            .bg(palette.canvas.gpui())
            .font_family(appearance.sans_family())
            .text_size(appearance.text_size(TextRole::Body))
            .text_color(palette.ink.gpui());
        div()
            .flex()
            .flex_col()
            .min_w_0()
            .gap(px(appearance
                .system
                .tokens
                .choice_spacing(appearance.density())
                .gap))
            .child(field_label(appearance, self.label))
            .child(div().h(row).child(control))
    }
}

fn field_label(appearance: &Appearance, label: SharedString) -> Div {
    div()
        .font_family(appearance.sans_family())
        .font_weight(FontWeight::MEDIUM)
        .text_size(label_size(appearance))
        .text_color(appearance.palette().ink.gpui())
        .child(label)
}
