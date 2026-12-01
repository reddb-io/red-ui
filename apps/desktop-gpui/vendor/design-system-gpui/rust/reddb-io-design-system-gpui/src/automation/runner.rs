use super::{Action, Automation, Error, Observation, SliderAdjustment, Target};
use crate::gpui::{App, ElementId, Window, component::ActiveTheme as _};
use serde::Deserialize;
use serde_json::{Value, json};

pub(super) const MAX_LINE: usize = 4096;
pub(super) type Reply = Result<Value, &'static str>;
type Details = Box<dyn Fn(&Observation, &Window, &App) -> Value>;

/// Configuration for a scoped GPUI automation session.
pub struct Runner {
    surface: String,
    scope: ElementId,
    allowed_clicks: Vec<ElementId>,
    allowed_sliders: Vec<ElementId>,
    allowed_hover: Vec<ElementId>,
    #[cfg(feature = "live-agent")]
    live_observation: Vec<ElementId>,
    details: Option<Details>,
}

impl Runner {
    /// Names the surface and its container, which must use `.id(...).test_support()`.
    /// Every control starts read-only until its identity is allowed explicitly.
    pub fn new(surface: impl Into<String>, scope: impl Into<ElementId>) -> Self {
        Self {
            surface: surface.into(),
            scope: scope.into(),
            allowed_clicks: Vec::new(),
            allowed_sliders: Vec::new(),
            allowed_hover: Vec::new(),
            #[cfg(feature = "live-agent")]
            live_observation: Vec::new(),
            details: None,
        }
    }

    /// Allows the stated control identities within the scope to receive clicks.
    pub fn allow_clicks(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_clicks = ids.into_iter().collect();
        self
    }

    /// Allows pointer hover over the specified named controls in this scope.
    pub fn allow_hover(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_hover = ids.into_iter().collect();
        self
    }

    /// Allows a one-step adjustment of the named slider thumbs within the scope.
    pub fn allow_slider_adjustments(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_sliders = ids.into_iter().collect();
        self
    }

    /// Includes additional registered controls as read-only observations in live sessions.
    /// Explicitly actionable controls are already included. Labels must be safe to expose.
    #[cfg(feature = "live-agent")]
    pub fn allow_live_observation(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.live_observation = ids.into_iter().collect();
        self
    }

    /// Adds application-owned verification data to stdio observations.
    pub fn with_details(
        mut self,
        details: impl Fn(&Observation, &Window, &App) -> Value + 'static,
    ) -> Self {
        self.details = Some(Box::new(details));
        self
    }

    pub(super) fn automation(&self, window: &Window) -> Automation {
        Automation::new(window, self.scope.clone())
            .allow_clicks(self.allowed_clicks.iter().cloned())
            .allow_slider_adjustments(self.allowed_sliders.iter().cloned())
            .allow_hover(self.allowed_hover.iter().cloned())
    }

    #[cfg(feature = "live-agent")]
    pub(super) fn live_automation(&self, window: &Window) -> Automation {
        let mut automation = self.automation(window);
        automation.observed_ids = Some(
            self.live_observation
                .iter()
                .chain(&self.allowed_clicks)
                .chain(&self.allowed_sliders)
                .chain(&self.allowed_hover)
                .cloned()
                .collect(),
        );
        automation
    }

    pub(super) fn respond(
        &self,
        command: Command,
        automation: &mut Automation,
        design_system_revision: &str,
        window: &mut Window,
        cx: &mut App,
        fixture: bool,
    ) -> Reply {
        let action = match command {
            Command::Observe => {
                let observation = automation.observe(window, cx).map_err(error_code)?;
                let controls: Vec<_> = observation
                    .controls
                    .iter()
                    .filter(|entry| entry.visible)
                    .map(|entry| {
                        json!({
                            "id": entry.id,
                            "role": entry.role.map(|role| format!("{role:?}")),
                            "label": entry.label,
                            "description": fixture.then_some(&entry.description),
                            "value": fixture.then_some(&entry.value),
                            "checked": entry.checked,
                            "disabled": entry.disabled,
                            "selected": entry.selected,
                            "expanded": entry.expanded,
                            "width": entry.width,
                            "height": entry.height,
                            "target": entry.can_click.then_some(entry.target.index),
                            "adjust_target": entry.can_adjust.then_some(entry.target.index),
                            "hover_target": entry.can_hover.then_some(entry.target.index),
                        })
                    })
                    .collect();
                return Ok(json!({
                    "protocol": 1,
                    "surface": self.surface,
                    "scheme": if cx.theme().mode.is_dark() { "dark" } else { "light" },
                    "design_system_revision": design_system_revision,
                    "revision": observation.revision,
                    "controls": controls,
                    "details": self.details.as_ref().filter(|_| fixture)
                        .map(|details| details(&observation, window, cx)),
                }));
            }
            Command::Click { revision, target } => Action::Click(Target {
                revision,
                index: target,
            }),
            Command::Hover { revision, target } => Action::Hover(Target {
                revision,
                index: target,
            }),
            Command::AdjustSlider {
                revision,
                target,
                direction,
            } => Action::AdjustSlider {
                target: Target {
                    revision,
                    index: target,
                },
                direction,
            },
            Command::Close => return Ok(json!({ "closed": true })),
        };
        automation.act(action, window, cx).map_err(error_code)?;
        Ok(json!({ "dispatched": true }))
    }
}

fn error_code(error: Error) -> &'static str {
    match error {
        Error::WrongWindow => "wrong_window",
        Error::ScopeUnavailable => "surface_not_ready",
        Error::StaleObservation => "stale_observation",
        Error::NotActionable => "not_actionable",
    }
}

#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "snake_case", deny_unknown_fields)]
pub(super) enum Command {
    Observe,
    Click {
        revision: u64,
        target: usize,
    },
    Hover {
        revision: u64,
        target: usize,
    },
    AdjustSlider {
        revision: u64,
        target: usize,
        direction: SliderAdjustment,
    },
    Close,
}

pub(super) fn response(id: Option<u64>, reply: Reply) -> Value {
    match reply {
        Ok(result) => json!({ "id": id, "ok": true, "result": result }),
        Err(error) => json!({ "id": id, "ok": false, "error": error }),
    }
}
