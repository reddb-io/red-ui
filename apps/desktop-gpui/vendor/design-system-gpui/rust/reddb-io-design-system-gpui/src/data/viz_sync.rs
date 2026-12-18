//! Linked multi-chart synchronization container for GPUI.
//!
//! Mirrors `kits/data/src/VizSyncGroup.svelte` and `kits/data/react/src/VizSyncGroup.tsx`,
//! backed by `crate::viz_core::VizSyncState`.

pub use crate::viz_core::{
    VizComparisonDelta, VizDensityProfile, VizDensityTier, VizPinnedPoint, VizScaleMode,
    VizSyncSnapshot, VizSyncState, compute_comparison_delta,
};
use crate::{Appearance, ButtonStyle, Density, TextRole};
use gpui_kit::{
    AnyElement, App, Context, ElementId, Entity, InteractiveElement as _, IntoElement,
    ParentElement, RenderOnce, Role, SharedString, StatefulInteractiveElement as _, Styled as _,
    TestSupportExt as _, Window, div,
};

/// Resolves the canonical `VizDensityProfile` from an `Appearance`'s global `Density`.
pub fn viz_density_profile(appearance: &Appearance) -> VizDensityProfile {
    let tier = match appearance.density() {
        Density::Tiny => VizDensityTier::Tiny,
        Density::Compact => VizDensityTier::Compact,
        Density::Comfortable => VizDensityTier::Comfortable,
        Density::Spacious => VizDensityTier::Spacious,
    };
    VizDensityProfile::for_tier(tier)
}

/// Changes emitted by linked charts and external filters.
#[derive(Clone, Debug)]
pub enum VizSyncAction {
    /// A source may only retire its own crosshair.
    Hover(ElementId, Option<f64>),
    Brush(Option<(f64, f64)>),
    Category(Option<String>),
    Pin(Option<VizPinnedPoint>),
    Focus(Option<String>),
    Scale(VizScaleMode),
    Reset,
}

/// Shared by one group and its charts. Keep the entity in the owning view.
#[derive(Default)]
pub struct VizSyncStore {
    state: VizSyncState,
    source: Option<ElementId>,
    initial_scale: VizScaleMode,
}

impl VizSyncStore {
    /// The configured scale survives Reset, just as in the web store.
    pub fn new(initial_scale: VizScaleMode) -> Self {
        Self {
            state: VizSyncState {
                scale_mode: initial_scale,
                ..Default::default()
            },
            initial_scale,
            source: None,
        }
    }

    /// Restore a dashboard without reviving another renderer's pointer.
    /// Reset still uses the owning view's configured scale.
    pub fn from_snapshot(initial_scale: VizScaleMode, snapshot: VizSyncSnapshot) -> Self {
        let mut state = snapshot.state;
        state.hover_x = None;
        let range = state.brush_range.take();
        state.set_brush_range(range);
        Self {
            state,
            source: None,
            initial_scale,
        }
    }

    pub fn snapshot(&self) -> &VizSyncState {
        &self.state
    }

    /// Notify observers once per effective change, without replacing sibling filters.
    pub fn dispatch(&mut self, action: VizSyncAction, cx: &mut Context<Self>) {
        let state = &mut self.state;
        let changed = match action {
            VizSyncAction::Hover(source, x) => {
                if x.is_some_and(|x| !x.is_finite())
                    || (x.is_none() && self.source.as_ref() != Some(&source))
                {
                    return;
                }
                let source = x.map(|_| source);
                if state.hover_x == x && self.source == source {
                    return;
                }
                state.hover_x = x;
                self.source = source;
                true
            }
            VizSyncAction::Brush(range) => state.set_brush_range(range),
            VizSyncAction::Category(value) => state.set_category(value.as_deref()),
            VizSyncAction::Pin(point) => replace_changed(&mut state.pinned_point, point),
            VizSyncAction::Focus(id) => replace_changed(&mut state.focused_series, id),
            VizSyncAction::Scale(mode) => replace_changed(&mut state.scale_mode, mode),
            VizSyncAction::Reset => {
                self.source = None;
                let mut next = VizSyncState::default();
                next.reset_all(self.initial_scale);
                replace_changed(state, next)
            }
        };
        if changed {
            cx.notify();
        }
    }
}

fn replace_changed<T: PartialEq>(value: &mut T, next: T) -> bool {
    if *value == next {
        return false;
    }
    *value = next;
    true
}

/// Synchronized visualization group presenting an active zoom / cross-filter / Pin A
/// status bar whenever any linked state is active across sibling charts.
#[derive(IntoElement)]
pub struct VizSyncGroup {
    appearance: Appearance,
    id: ElementId,
    label: SharedString,
    state: VizSyncState,
    store: Option<Entity<VizSyncStore>>,
    show_bar: bool,
    children: crate::Children,
}

impl VizSyncGroup {
    pub fn new(appearance: &Appearance, id: impl Into<ElementId>) -> Self {
        Self {
            appearance: appearance.clone(),
            id: id.into(),
            label: SharedString::from("Synchronized visualizations"),
            state: VizSyncState::default(),
            store: None,
            show_bar: true,
            children: crate::Children::new(),
        }
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = label.into();
        self
    }

    pub fn state(mut self, state: VizSyncState) -> Self {
        self.store = None;
        self.state = state;
        self
    }

    /// Connect the status bar and its controls to the charts' shared state.
    pub fn linked(mut self, store: &Entity<VizSyncStore>) -> Self {
        self.store = Some(store.clone());
        self
    }

    pub fn show_bar(mut self, show: bool) -> Self {
        self.show_bar = show;
        self
    }

    fn has_active_state(&self) -> bool {
        self.state.brush_range.is_some()
            || self.state.selected_category.is_some()
            || self.state.pinned_point.is_some()
            || self.state.scale_mode != VizScaleMode::Linear
    }
}

impl ParentElement for VizSyncGroup {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for VizSyncGroup {
    fn render(mut self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        if let Some(store) = &self.store {
            self.state = store.read(cx).snapshot().clone();
        }
        let a = &self.appearance;
        let s = a.spatial();
        let p = a.palette();
        let active = self.has_active_state();
        let mut root = div()
            .id(self.id.clone())
            .test_support()
            .role(Role::Group)
            .aria_label(self.label)
            .flex()
            .flex_col()
            .gap(s.gap_md())
            .w_full();

        if self.show_bar && active {
            let mut bar = div()
                .id((self.id.clone(), "sync-bar"))
                .test_support()
                .role(Role::Status)
                .flex()
                .flex_wrap()
                .items_center()
                .gap(s.gap_sm())
                .px(s.inset_sm())
                .py(s.gap_sm())
                .rounded(a.radius())
                .bg(p.sunken.gpui())
                .border_1()
                .border_color(p.border.gpui());
            let button = |key: &'static str, label: &'static str, action: VizSyncAction| {
                self.store.as_ref().map(|store| {
                    let store = store.clone();
                    a.button((self.id.clone(), key), label, ButtonStyle::Outline, None)
                        .on_click(move |_, window, cx| {
                            store.update(cx, |s, cx| s.dispatch(action.clone(), cx));
                            window.refresh();
                        })
                })
            };
            let caption = |text: String| a.text(TextRole::Caption).min_w_0().child(text);
            if self.state.brush_range.is_some() {
                bar = bar.child(caption("Zoomed window".into())).children(button(
                    "clear-zoom",
                    "Clear zoom",
                    VizSyncAction::Brush(None),
                ));
            }
            if let Some(cat) = &self.state.selected_category {
                bar = bar
                    .child(caption(format!("Filter: {cat}")))
                    .children(button(
                        "clear-category",
                        "Clear category filter",
                        VizSyncAction::Category(None),
                    ));
            }
            if let Some(pin) = &self.state.pinned_point {
                bar = bar
                    .child(caption(format!("Pin A: {}", pin.label)))
                    .children(button(
                        "unpin",
                        "Unpin comparison anchor",
                        VizSyncAction::Pin(None),
                    ));
            }
            if self.state.scale_mode != VizScaleMode::Linear {
                let mode = match self.state.scale_mode {
                    VizScaleMode::Linear => "linear",
                    VizScaleMode::Log => "log",
                    VizScaleMode::Normalized => "normalized",
                };
                bar = bar.child(caption(format!("Scale: {mode}")));
            }
            root = root.child(bar.children(button("reset", "Reset all", VizSyncAction::Reset)));
        }

        root.children(self.children)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn restores_dashboard_without_a_stale_pointer() {
        let snapshot = VizSyncSnapshot {
            state: VizSyncState {
                hover_x: Some(9.0),
                brush_range: Some((10.0, 5.0)),
                selected_category: Some("storage".into()),
                focused_series: Some("p95".into()),
                scale_mode: VizScaleMode::Log,
                ..Default::default()
            },
            hover_source: Some("browser".into()),
        };
        let store = VizSyncStore::from_snapshot(VizScaleMode::Linear, snapshot);
        let state = store.snapshot();
        assert_eq!(state.hover_x, None);
        assert_eq!(state.brush_range, Some((5.0, 10.0)));
        assert_eq!(state.selected_category.as_deref(), Some("storage"));
        assert_eq!(state.focused_series.as_deref(), Some("p95"));
        assert_eq!(state.scale_mode, VizScaleMode::Log);
        assert_eq!(store.initial_scale, VizScaleMode::Linear);
    }
}
