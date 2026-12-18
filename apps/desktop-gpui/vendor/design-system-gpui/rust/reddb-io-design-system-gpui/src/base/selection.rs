use super::{CollectionQuery, Field};
use crate::{Appearance, Density, IconName, TextRole, TypeRole as _};
use gpui::{
    AnyElement, App, AppContext as _, Context, ElementId, Entity, FocusHandle, Focusable as _,
    FontWeight, InteractiveElement as _, IntoElement, ParentElement, RenderOnce, Role,
    SharedString, StatefulInteractiveElement as _, Styled, Subscription, Task, TestSupportExt as _,
    Window,
    base::ElementExt as _,
    component::{
        IndexPath, Sizable as _, Size,
        searchable_list::{SearchableListDelegate, SearchableListItem},
        select::{Select as NativeSelect, SelectEvent, SelectState as NativeSelection},
        tooltip::Tooltip,
    },
    div,
    prelude::FluentBuilder as _,
    px,
};
use gpui_kit as gpui;
use std::{
    cell::{Cell, RefCell},
    rc::Rc,
};

/// A choice with a stable value and a visible label.
#[derive(Clone)]
pub struct SelectOption {
    value: SharedString,
    label: SharedString,
    keywords: Vec<SharedString>,
    disabled: bool,
}

impl SelectOption {
    /// Creates one enabled choice. Values must be unique within a control.
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            keywords: Vec::new(),
            disabled: false,
        }
    }

    /// Adds searchable aliases, descriptions or codes to this choice.
    pub fn keywords(mut self, keywords: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.keywords = keywords.into_iter().map(Into::into).collect();
        self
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

mod multiple;
pub use multiple::SearchSelect;

type Search = Rc<dyn Fn(&str, &mut Window, &mut App) -> Task<()>>;

struct Options {
    remote: Option<Search>,
    multiple: bool,
    items: Vec<SelectOption>,
    visible: Vec<usize>,
    appearance: Rc<RefCell<Appearance>>,
}

impl Options {
    fn longest_label(&self) -> usize {
        self.items
            .iter()
            .map(|item| item.label.chars().count())
            .max()
            .unwrap_or(0)
    }

    fn new(
        items: impl IntoIterator<Item = SelectOption>,
        appearance: Rc<RefCell<Appearance>>,
    ) -> Self {
        let items: Vec<_> = items.into_iter().collect();
        Self {
            remote: None,
            multiple: false,
            visible: (0..items.len()).collect(),
            items,
            appearance,
        }
    }
}

impl SearchableListDelegate for Options {
    type Item = SelectOption;

    fn items_count(&self, _: usize) -> usize {
        self.visible.len()
    }

    fn item(&self, ix: IndexPath) -> Option<&Self::Item> {
        // Section one is addressable only for restoring values hidden by a search.
        if self.multiple && ix.section == 1 {
            return self.items.get(ix.row);
        }
        self.visible.get(ix.row).map(|index| &self.items[*index])
    }

    fn position<V>(&self, value: &V) -> Option<IndexPath>
    where
        Self::Item: SearchableListItem<Value = V>,
        V: PartialEq,
    {
        self.visible
            .iter()
            .position(|index| !self.items[*index].disabled && self.items[*index].value() == value)
            .map(IndexPath::new)
            .or_else(|| {
                if !self.multiple {
                    return None;
                }
                self.items
                    .iter()
                    .position(|item| !item.disabled && item.value() == value)
                    .map(|row| IndexPath::new(row).section(1))
            })
    }

    fn perform_search(&mut self, query: &str, window: &mut Window, cx: &mut App) -> Task<()> {
        if let Some(search) = &self.remote {
            self.visible.clear();
            return search(query, window, cx);
        }
        let query = CollectionQuery::new(query);
        let mut matches: Vec<_> = self
            .items
            .iter()
            .enumerate()
            .filter_map(|(index, item)| {
                let fields = std::iter::once(item.label.as_ref())
                    .chain(item.keywords.iter().map(|k| k.as_ref()));
                query.score(fields).map(|score| (score, index))
            })
            .collect();
        matches.sort_unstable();
        self.visible = matches.into_iter().map(|(_, index)| index).collect();
        Task::ready(())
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
        let spacing = appearance.spatial();
        let choice = appearance
            .system
            .tokens
            .choice_spacing(appearance.density());
        Some(
            div()
                .flex()
                .w_full()
                .min_w_0()
                .min_h(spacing.control_height_md())
                .items_center()
                .justify_between()
                .gap(spacing.gap_md())
                .font_family(appearance.sans_family())
                .type_role(&appearance, TextRole::Body)
                .child(
                    div()
                        .truncate()
                        .id(item.value.clone())
                        .role(Role::Label)
                        .aria_value(item.label.clone())
                        .tooltip({
                            let label = item.label.clone();
                            move |window, cx| Tooltip::new(label.clone()).build(window, cx)
                        })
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
    trigger: FocusHandle,
    longest_label: Rc<Cell<usize>>,
    native: Entity<NativeSelection<Options>>,
    appearance: Rc<RefCell<Appearance>>,
}

impl Selection {
    fn new(
        appearance: &Appearance,
        options: impl IntoIterator<Item = SelectOption>,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        let appearance = Rc::new(RefCell::new(appearance.clone()));
        let delegate = Options::new(options, Rc::clone(&appearance));
        let longest_label = Rc::new(Cell::new(delegate.longest_label()));
        let native = cx.new(|cx| NativeSelection::new(delegate, None, window, cx).searchable(true));
        Self {
            trigger: native.focus_handle(cx),
            native,
            appearance,
            longest_label,
        }
    }

    /// Returns the committed value. An empty selection returns None.
    pub fn value<'a>(&self, cx: &'a App) -> Option<&'a SharedString> {
        self.native.read(cx).selected_value()
    }

    /// Selects a value programmatically. An unknown or disabled value clears the selection.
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

    /// Replaces the options and preserves a selected value that is still enabled.
    pub fn set_options(
        &self,
        options: impl IntoIterator<Item = SelectOption>,
        window: &mut Window,
        cx: &mut App,
    ) {
        let delegate = Options::new(options, Rc::clone(&self.appearance));
        self.longest_label.set(delegate.longest_label());
        self.native
            .update(cx, |state, cx| state.set_items(delegate, window, cx));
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
        self.in_field(Field::new(appearance, id, label))
    }

    /// Renders this selection with the field's label, requirement and validation feedback.
    pub fn in_field(&self, field: Field) -> SelectionField {
        SelectionField {
            selection: self.clone(),
            field,
            placeholder: None,
            clearable: false,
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
        Self(Selection::new(appearance, options, window, cx))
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
        Self(Selection::new(appearance, options, window, cx))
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
    field: Field,
    placeholder: Option<SharedString>,
    clearable: bool,
    disabled: bool,
}

impl SelectionField {
    /// Supplies the text shown before a choice is selected.
    pub fn placeholder(mut self, placeholder: impl Into<SharedString>) -> Self {
        self.placeholder = Some(placeholder.into());
        self
    }

    /// Shows a clear button and accepts Delete on the focused trigger. Both report `None` through `on_change`.
    pub fn clearable(mut self, clearable: bool) -> Self {
        self.clearable = clearable;
        self
    }

    /// Prevents opening or changing the field.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for SelectionField {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        *self.selection.appearance.borrow_mut() = self.field.appearance.clone();
        let appearance = &self.field.appearance;
        let spacing = appearance.spatial();
        let palette = appearance.palette();
        let height = appearance.control_height(None);
        let anchor_width =
            window.use_keyed_state((self.field.id.clone(), "anchor-width"), cx, |_, _| px(0.));
        let body = appearance.text_size(TextRole::Body);
        // Allow long paths to use the space beside a narrow toolbar trigger.
        let preferred =
            body * (self.selection.longest_label.get() as f32 * 0.6 + 4.).clamp(24., 64.);
        let available = (window.viewport_size().width - 2. * spacing.gap_md()).max(px(1.));
        let menu_width = preferred.max(*anchor_width.read(cx)).min(available);
        let popup_size = match appearance.density() {
            Density::Tiny => Size::Small,
            Density::Compact => Size::Medium,
            Density::Comfortable => Size::Medium,
            Density::Spacious => Size::Large,
        };
        let control = NativeSelect::new(&self.selection.native)
            .id(self.field.id.clone())
            .accessibility_label(self.field.control_label())
            .when_some(self.placeholder, |control, value| {
                control.placeholder(value)
            })
            .cleanable(self.clearable)
            .disabled(self.disabled)
            .with_size(popup_size)
            .menu_width(menu_width)
            .menu_max_h(spacing.control_height_md() * 8.)
            .h(height)
            .px(appearance.inset_for(None))
            .py_0()
            .rounded(appearance.radius())
            .border_color(self.field.border_color().gpui())
            .bg(palette.canvas.gpui())
            .font_family(appearance.sans_family())
            .type_role(appearance, TextRole::Body)
            .text_color(palette.ink.gpui());
        let selection = self.selection.clone();
        let can_clear = self.clearable && !self.disabled && selection.value(cx).is_some();
        self.field.control(
            (!self.disabled).then(|| self.selection.native.focus_handle(cx)),
            div()
                .h(height)
                .when(can_clear, |el| {
                    el.on_key_down(move |event, window, cx| {
                        if event.keystroke.key == "delete" && selection.trigger.is_focused(window) {
                            selection.native.update(cx, |state, cx| {
                                state.set_selected_index(None, window, cx);
                                cx.emit(SelectEvent::Confirm(None));
                                cx.notify();
                            });
                            cx.stop_propagation();
                        }
                    })
                })
                .on_prepaint(move |bounds, _, cx| {
                    if *anchor_width.read(cx) != bounds.size.width {
                        anchor_width.update(cx, |width, cx| {
                            *width = bounds.size.width;
                            cx.notify();
                        });
                    }
                })
                .child(control),
        )
    }
}
