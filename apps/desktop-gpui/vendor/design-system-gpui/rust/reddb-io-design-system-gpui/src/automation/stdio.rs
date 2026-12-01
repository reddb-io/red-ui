use super::runner::{Command, MAX_LINE, Reply, Runner, response};
use crate::{
    Appearance,
    gpui::{AnyWindowHandle, App},
};
use serde::Deserialize;
use std::{
    io::{self, BufRead as _, Read as _, Write as _},
    sync::mpsc::{self, SyncSender, TryRecvError},
    time::{Duration, Instant},
};

const MAX_COMMANDS: usize = 64;
const SESSION_LIMIT: Duration = Duration::from_secs(120);

impl Runner {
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
                let result = handle
                    .update(cx, |_, window, cx| {
                        let automation = automation.get_or_insert_with(|| self.automation(window));
                        self.respond(
                            request.command,
                            automation,
                            &design_system_revision,
                            window,
                            cx,
                            true,
                        )
                    })
                    .unwrap_or(Err("window_closed"));
                if write(Some(request.id), result).is_err() || close {
                    break;
                }
            }
            cx.update(|cx| cx.quit());
        })
        .detach();
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Request {
    id: u64,
    command: Command,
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

fn write(id: Option<u64>, reply: Reply) -> io::Result<()> {
    let mut stdout = io::stdout().lock();
    writeln!(stdout, "{}", response(id, reply))?;
    stdout.flush()
}
