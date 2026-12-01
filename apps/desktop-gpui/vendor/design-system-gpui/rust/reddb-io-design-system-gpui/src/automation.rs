//! Scoped observation and input for opted-in GPUI windows.

#[cfg(feature = "live-agent")]
mod live;
#[cfg(feature = "agent-automation")]
mod runner;
#[cfg(feature = "agent-automation")]
mod stdio;
#[cfg(feature = "live-agent")]
pub use live::LiveSession;
#[cfg(feature = "agent-automation")]
pub use runner::Runner;

use crate::gpui::{
    AnyWindowHandle, App, Bounds, ElementId, FocusHandle, Global, MouseButton, Pixels, Role,
    WeakFocusHandle, Window,
    test::{TestEventExt, TestQueryExt, TestWindowExt},
};
use std::{
    collections::HashMap,
    sync::atomic::{AtomicU64, Ordering},
};

static NEXT_REVISION: AtomicU64 = AtomicU64::new(1);

// Installed on first observation. The weak handles follow GPUI's element lifetime.
#[derive(Default)]
struct SliderBindings(HashMap<(AnyWindowHandle, Vec<ElementId>), WeakFocusHandle>);

impl Global for SliderBindings {}

pub(crate) fn bind_slider(
    window: &Window,
    cx: &mut App,
    path: &[ElementId],
    focus: &WeakFocusHandle,
) {
    if cx.try_global::<SliderBindings>().is_some() {
        cx.global_mut::<SliderBindings>()
            .0
            .insert((window.window_handle(), path.to_vec()), focus.clone());
    }
}

fn slider_focus(window: &Window, cx: &App, path: &[ElementId]) -> Option<FocusHandle> {
    cx.try_global::<SliderBindings>()?
        .0
        .get(&(window.window_handle(), path.to_vec()))?
        .upgrade()
        .filter(|handle| handle.is_rendered(window))
}

/// An opaque target obtained from a single observation.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Target {
    revision: u64,
    index: usize,
}

/// Observable semantics from a registered control in the test scope.
#[derive(Clone, Debug, PartialEq)]
pub struct Control {
    pub target: Target,
    pub id: String,
    pub role: Option<Role>,
    pub label: Option<String>,
    /// Supplemental text on buttons, groups, alerts and status messages.
    pub description: Option<String>,
    pub value: Option<String>,
    pub visible: bool,
    pub disabled: Option<bool>,
    pub checked: Option<bool>,
    pub selected: Option<bool>,
    pub expanded: Option<bool>,
    pub can_click: bool,
    pub can_adjust: bool,
    pub can_hover: bool,
    pub width: f32,
    pub height: f32,
}

/// A completed GPUI frame projected into controls. Editable text and pointer
/// positions are kept out of the observation.
#[derive(Clone, Debug)]
pub struct Observation {
    pub revision: u64,
    pub controls: Vec<Control>,
}

/// A bounded window-local action against a recent observation.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Action {
    Click(Target),
    Hover(Target),
    AdjustSlider {
        target: Target,
        direction: SliderAdjustment,
    },
}

/// One native keyboard step of a named slider thumb.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[cfg_attr(feature = "agent-automation", derive(serde::Deserialize))]
#[cfg_attr(feature = "agent-automation", serde(rename_all = "snake_case"))]
pub enum SliderAdjustment {
    Increase,
    Decrease,
}

/// Reasons an operation could not be performed.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Error {
    WrongWindow,
    ScopeUnavailable,
    StaleObservation,
    NotActionable,
}

impl std::fmt::Display for Error {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        formatter.write_str(match self {
            Self::WrongWindow => "the automation session belongs to a different window",
            Self::ScopeUnavailable => "expected exactly one visible registered scope",
            Self::StaleObservation => "observe the current frame before acting",
            Self::NotActionable => "the observed control does not support this action",
        })
    }
}

impl std::error::Error for Error {}

#[derive(PartialEq)]
struct Entry {
    path: Vec<ElementId>,
    bounds: Bounds<Pixels>,
    control: Control,
}

/// A session bound to one window and one uniquely identified registered scope.
pub struct Automation {
    window: AnyWindowHandle,
    scope: ElementId,
    allowed_clicks: Option<Vec<ElementId>>,
    allowed_sliders: Vec<ElementId>,
    allowed_hover: Vec<ElementId>,
    observed_ids: Option<Vec<ElementId>>,
    observation: Option<(u64, Vec<Entry>)>,
}

impl Automation {
    /// Binds a session to a container identified with GPUI's `.id().test_support()`.
    pub fn new(window: &Window, scope: impl Into<ElementId>) -> Self {
        Self {
            window: window.window_handle(),
            scope: scope.into(),
            allowed_clicks: None,
            allowed_sliders: Vec::new(),
            allowed_hover: Vec::new(),
            observed_ids: None,
            observation: None,
        }
    }

    /// Limits clicks to the supplied element identities in the registered scope.
    pub fn allow_clicks(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_clicks = Some(ids.into_iter().collect());
        self
    }

    /// Allows pointer hover over the specified named controls in this scope.
    pub fn allow_hover(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_hover = ids.into_iter().collect();
        self
    }

    /// Allows a one-step adjustment of the given slider thumb identities in this scope.
    pub fn allow_slider_adjustments(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_sliders = ids.into_iter().collect();
        self
    }

    /// Completes a frame and replaces the previous observation.
    pub fn observe(&mut self, window: &mut Window, cx: &mut App) -> Result<Observation, Error> {
        self.check_window(window)?;
        self.observation = None;
        let revision = NEXT_REVISION.fetch_add(1, Ordering::Relaxed);
        let entries = self.capture(window, cx, revision)?;
        let controls = entries.iter().map(|entry| entry.control.clone()).collect();
        self.observation = Some((revision, entries));
        Ok(Observation { revision, controls })
    }

    /// Revalidates the frame, consumes the observation and dispatches the action.
    /// Use `verify` to check the outcome after any application work completes.
    pub fn act(&mut self, action: Action, window: &mut Window, cx: &mut App) -> Result<(), Error> {
        self.check_window(window)?;
        let target = match action {
            Action::Click(target) | Action::Hover(target) | Action::AdjustSlider { target, .. } => {
                target
            }
        };
        let (revision, entries) = self.observation.as_ref().ok_or(Error::StaleObservation)?;
        if *revision != target.revision {
            return Err(Error::StaleObservation);
        }
        let entry = entries.get(target.index).ok_or(Error::NotActionable)?;
        let allowed = match action {
            Action::Click(_) => entry.control.can_click,
            Action::Hover(_) => entry.control.can_hover,
            Action::AdjustSlider { .. } => entry.control.can_adjust,
        };
        if !allowed {
            return Err(Error::NotActionable);
        }
        let position = entry.bounds.center();
        let (revision, entries) = self.observation.take().ok_or(Error::StaleObservation)?;
        if self.capture(window, cx, revision).ok().as_ref() != Some(&entries) {
            return Err(Error::StaleObservation);
        }
        match action {
            Action::Click(_) => {
                window.pointer_move(position, None, cx);
                window.pointer_down(position, MouseButton::Left, cx);
                window.pointer_up(position, MouseButton::Left, cx);
            }
            Action::Hover(_) => window.pointer_move(position, None, cx),
            Action::AdjustSlider { direction, .. } => {
                let focus = slider_focus(window, cx, &entries[target.index].path)
                    .ok_or(Error::NotActionable)?;
                if window.modifiers().modified() {
                    return Err(Error::NotActionable);
                }
                focus.focus(window, cx);
                if !focus.is_focused(window) {
                    return Err(Error::NotActionable);
                }
                let key = match direction {
                    SliderAdjustment::Increase => "up",
                    SliderAdjustment::Decrease => "down",
                };
                window.press(key, cx);
            }
        }
        Ok(())
    }

    /// Completes a frame and evaluates a check supplied by the application or test.
    pub fn verify(
        &self,
        window: &mut Window,
        cx: &mut App,
        check: impl FnOnce(&Window, &App) -> bool,
    ) -> Result<bool, Error> {
        self.check_window(window)?;
        window.render_frame(cx);
        Ok(check(window, cx))
    }

    fn check_window(&self, window: &Window) -> Result<(), Error> {
        if window.window_handle() != self.window {
            return Err(Error::WrongWindow);
        }
        Ok(())
    }

    fn capture(
        &self,
        window: &mut Window,
        cx: &mut App,
        revision: u64,
    ) -> Result<Vec<Entry>, Error> {
        if !self.allowed_sliders.is_empty() {
            cx.default_global::<SliderBindings>()
                .0
                .retain(|_, focus| focus.upgrade().is_some());
        }
        window.render_frame(cx);
        let elements = window.elements();
        if self.observed_ids.is_some()
            && elements.iter().any(|element| {
                element.visible()
                    && matches!(element.role(), Some(Role::Dialog | Role::AlertDialog))
            })
        {
            return Err(Error::ScopeUnavailable);
        }
        let mut scopes = elements
            .iter()
            .filter(|element| element.path().last() == Some(&self.scope));
        let scope = scopes.next().ok_or(Error::ScopeUnavailable)?;
        if !scope.visible() || scopes.next().is_some() {
            return Err(Error::ScopeUnavailable);
        }
        let viewport = Bounds::new(Default::default(), window.viewport_size());
        Ok(elements
            .iter()
            .filter(|element| {
                element.path().len() > scope.path().len()
                    && element.path().starts_with(scope.path())
                    && element.role().is_some()
                    && self
                        .observed_ids
                        .as_ref()
                        .is_none_or(|ids| element.path().last().is_some_and(|id| ids.contains(id)))
            })
            .enumerate()
            .map(|(index, element)| {
                let role = element.role();
                let visible = element.visible();
                let disabled = element.disabled();
                let id = element
                    .path()
                    .last()
                    .expect("scoped element has an identity");
                let bounds = element.bounds();
                let actionable = visible
                    && disabled != Some(true)
                    && element.label().is_some_and(|label| !label.is_empty())
                    && viewport.contains(&bounds.center())
                    && scope.bounds().contains(&bounds.center());
                Entry {
                    path: element.path().to_vec(),
                    bounds,
                    control: Control {
                        target: Target { revision, index },
                        id: id.to_string(),
                        role,
                        label: element.label().map(str::to_owned),
                        description: if matches!(
                            role,
                            Some(Role::Button | Role::Group | Role::Status | Role::Alert)
                        ) {
                            element.description().map(str::to_owned)
                        } else {
                            None
                        },
                        value: if matches!(role, Some(Role::ProgressIndicator | Role::Meter)) {
                            element.value().map(str::to_owned)
                        } else if role == Some(Role::Slider) {
                            element
                                .value()
                                .filter(|value| value.parse::<f64>().is_ok_and(f64::is_finite))
                                .map(str::to_owned)
                        } else {
                            None
                        },
                        visible,
                        disabled,
                        checked: element.checked(),
                        selected: element.selected(),
                        expanded: element.expanded(),
                        width: bounds.size.width.as_f32(),
                        height: bounds.size.height.as_f32(),
                        can_click: (role == Some(Role::Button)
                            || (matches!(role, Some(Role::Tab | Role::Link))
                                && self.allowed_clicks.is_some()))
                            && actionable
                            && self
                                .allowed_clicks
                                .as_ref()
                                .is_none_or(|ids| ids.contains(id)),
                        can_hover: matches!(role, Some(Role::Button | Role::Link))
                            && actionable
                            && self.allowed_hover.contains(id),
                        can_adjust: role == Some(Role::Slider)
                            && actionable
                            && self.allowed_sliders.contains(id)
                            && slider_focus(window, cx, element.path()).is_some(),
                    },
                }
            })
            .collect())
    }
}
