use super::{Action, Automation, Error, Observation, Target};
use crate::{
    Appearance,
    gpui::{AnyWindowHandle, App, ElementId, Window, component::ActiveTheme as _},
};
use serde::Deserialize;
use serde_json::{Value, json};
use std::{
    io::{self, BufRead as _, Read as _, Write as _},
    sync::mpsc::{self, SyncSender, TryRecvError},
    time::{Duration, Instant},
};

const MAX_LINE: usize = 4096;
const MAX_COMMANDS: usize = 64;
const SESSION_LIMIT: Duration = Duration::from_secs(120);

type Details = Box<dyn Fn(&Observation, &Window, &App) -> Value>;

/// A local JSON Lines session for one application-owned GPUI test window.
pub struct Runner {
    surface: String,
    scope: ElementId,
    allowed_clicks: Vec<ElementId>,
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
            details: None,
        }
    }

    /// Allows the stated button identities within the scope to receive clicks.
    pub fn allow_clicks(mut self, ids: impl IntoIterator<Item = ElementId>) -> Self {
        self.allowed_clicks = ids.into_iter().collect();
        self
    }

    /// Adds application-owned verification data to the observation's `details`.
    pub fn with_details(
        mut self,
        details: impl Fn(&Observation, &Window, &App) -> Value + 'static,
    ) -> Self {
        self.details = Some(Box::new(details));
        self
    }

    /// Serves stdin and stdout for a dedicated test process until close, EOF or the session limit.
    /// Start this only after the application has selected its test fixture and created its window.
    /// The runner quits the owning app when the session finishes. Reserve stdout for replies.
    pub fn serve(self, handle: AnyWindowHandle, appearance: &Appearance, cx: &mut App) {
        let design_system_revision = appearance.source().revision.clone();
        let (sender, receiver) = mpsc::sync_channel(1);
        std::thread::spawn(move || input(sender));
        cx.spawn(async move |cx| {
            let deadline = Instant::now() + SESSION_LIMIT;
            let mut automation = None;
            let mut commands = 0;
            while commands < MAX_COMMANDS && Instant::now() < deadline {
                let request = match receiver.try_recv() {
                    Ok(Ok(request)) => request,
                    Ok(Err(())) => {
                        let _ = write(None, Err("invalid_request"));
                        break;
                    }
                    Err(TryRecvError::Disconnected) => break,
                    Err(TryRecvError::Empty) => {
                        cx.background_executor()
                            .timer(Duration::from_millis(10))
                            .await;
                        continue;
                    }
                };
                commands += 1;
                let close = matches!(request.command, Command::Close);
                let result = handle.update(cx, |_, window, cx| {
                    let automation = automation.get_or_insert_with(|| {
                        Automation::new(window, self.scope.clone())
                            .allow_clicks(self.allowed_clicks.iter().cloned())
                    });
                    match request.command {
                        Command::Observe => {
                            let observation = automation.observe(window, cx).map_err(error_code)?;
                            let controls: Vec<_> = observation.controls.iter()
                                .filter(|entry| entry.visible)
                                .map(|entry| json!({
                                    "id": entry.id,
                                    "role": entry.role.map(|role| format!("{role:?}")),
                                    "label": entry.label,
                                    "value": entry.value,
                                    "checked": entry.checked,
                                    "disabled": entry.disabled,
                                    "selected": entry.selected,
                                    "expanded": entry.expanded,
                                    "width": entry.width,
                                    "height": entry.height,
                                    "target": entry.can_click.then_some(entry.target.index),
                                }))
                                .collect();
                            Ok(json!({
                                "protocol": 1,
                                "surface": self.surface,
                                "scheme": if cx.theme().mode.is_dark() { "dark" } else { "light" },
                                "design_system_revision": design_system_revision,
                                "revision": observation.revision,
                                "controls": controls,
                                "details": self.details.as_ref().map(|details| details(&observation, window, cx)),
                            }))
                        }
                        Command::Click { revision, target } => {
                            automation.act(Action::Click(Target { revision, index: target }), window, cx)
                                .map_err(error_code)?;
                            Ok(json!({ "dispatched": true }))
                        }
                        Command::Close => Ok(json!({ "closed": true })),
                    }
                }).unwrap_or(Err("window_closed"));
                if write(Some(request.id), result).is_err() || close {
                    break;
                }
            }
            cx.update(|cx| cx.quit());
        }).detach();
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
#[serde(deny_unknown_fields)]
struct Request {
    id: u64,
    command: Command,
}

#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "snake_case", deny_unknown_fields)]
enum Command {
    Observe,
    Click { revision: u64, target: usize },
    Close,
}

fn input(sender: SyncSender<Result<Request, ()>>) {
    let mut stdin = io::stdin().lock();
    let mut line = Vec::new();
    loop {
        line.clear();
        let result = match stdin
            .by_ref()
            .take((MAX_LINE + 1) as u64)
            .read_until(b'\n', &mut line)
        {
            Ok(0) => break,
            Ok(bytes) if bytes <= MAX_LINE && line.ends_with(b"\n") => {
                serde_json::from_slice(&line).map_err(|_| ())
            }
            _ => Err(()),
        };
        let malformed = result.is_err();
        if sender.send(result).is_err() || malformed {
            break;
        }
    }
}

fn write(id: Option<u64>, result: Result<Value, &'static str>) -> io::Result<()> {
    let reply = match result {
        Ok(result) => json!({ "id": id, "ok": true, "result": result }),
        Err(error) => json!({ "id": id, "ok": false, "error": error }),
    };
    let mut stdout = io::stdout().lock();
    writeln!(stdout, "{reply}")?;
    stdout.flush()
}
