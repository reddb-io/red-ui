//! Scoped observation and input for a GPUI test window.

#[cfg(feature = "agent-automation")]
mod stdio;
#[cfg(feature = "agent-automation")]
pub use stdio::Runner;

use crate::gpui::{
    AnyWindowHandle, App, Bounds, ElementId, MouseButton, Pixels, Role, Window,
    test::{TestEventExt, TestQueryExt, TestWindowExt},
};
use std::sync::atomic::{AtomicU64, Ordering};

static NEXT_REVISION: AtomicU64 = AtomicU64::new(1);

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
    pub value: Option<String>,
    pub visible: bool,
    pub disabled: Option<bool>,
    pub checked: Option<bool>,
    pub selected: Option<bool>,
    pub expanded: Option<bool>,
    pub can_click: bool,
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

/// A supported window-local action. Clicks currently target visible buttons
/// whose native semantics do not mark them as disabled.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Action {
    Click(Target),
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
            Self::NotActionable => "the observed control does not support clicking",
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

/// A session bound to one test window and one uniquely identified registered scope.
pub struct Automation {
    window: AnyWindowHandle,
    scope: ElementId,
    allowed_clicks: Option<Vec<ElementId>>,
    observation: Option<(u64, Vec<Entry>)>,
}

impl Automation {
    /// Binds a session to a container identified with GPUI's `.id().test_support()`.
    pub fn new(window: &Window, scope: impl Into<ElementId>) -> Self {
        Self {
            window: window.window_handle(),
            scope: scope.into(),
            allowed_clicks: None,
            observation: None,
        }
    }

    /// Limits clicks to the supplied element identities in the registered scope.
    pub fn allow_clicks(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_clicks = Some(ids.into_iter().collect());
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

    /// Revalidates the frame, consumes the observation and dispatches a click.
    /// Use `verify` to check the outcome after any application work completes.
    pub fn act(&mut self, action: Action, window: &mut Window, cx: &mut App) -> Result<(), Error> {
        self.check_window(window)?;
        let Action::Click(target) = action;
        let (revision, entries) = self.observation.as_ref().ok_or(Error::StaleObservation)?;
        if *revision != target.revision {
            return Err(Error::StaleObservation);
        }
        let entry = entries.get(target.index).ok_or(Error::NotActionable)?;
        if !entry.control.can_click {
            return Err(Error::NotActionable);
        }
        let position = entry.bounds.center();
        let (revision, entries) = self.observation.take().ok_or(Error::StaleObservation)?;
        if self.capture(window, cx, revision).ok().as_ref() != Some(&entries) {
            return Err(Error::StaleObservation);
        }
        window.pointer_move(position, None, cx);
        window.pointer_down(position, MouseButton::Left, cx);
        window.pointer_up(position, MouseButton::Left, cx);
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
        window.render_frame(cx);
        let elements = window.elements();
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
                Entry {
                    path: element.path().to_vec(),
                    bounds,
                    control: Control {
                        target: Target { revision, index },
                        id: id.to_string(),
                        role,
                        label: element.label().map(str::to_owned),
                        value: if role == Some(Role::ProgressIndicator) {
                            element.value().map(str::to_owned)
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
                        can_click: role == Some(Role::Button)
                            && visible
                            && disabled != Some(true)
                            && element.label().is_some_and(|label| !label.is_empty())
                            && self
                                .allowed_clicks
                                .as_ref()
                                .is_none_or(|ids| ids.contains(id))
                            && viewport.contains(&bounds.center())
                            && scope.bounds().contains(&bounds.center()),
                    },
                }
            })
            .collect())
    }
}
