use super::Automation;
use super::runner::{Command, MAX_LINE, Reply, Runner, response};
use crate::{
    Appearance,
    gpui::{App, ClipboardItem, Subscription, Task, Window, component::WindowExt as _},
};
use serde::Deserialize;
use serde_json::json;
use std::{
    io,
    net::{Ipv4Addr, SocketAddrV4},
    sync::OnceLock,
    time::Duration,
};
use subtle::ConstantTimeEq;
use tokio::{
    io::{AsyncBufReadExt, AsyncReadExt, AsyncWriteExt, BufReader},
    net::{TcpListener, TcpStream},
    runtime::{Builder, Runtime},
    sync::{mpsc, oneshot},
    task::JoinHandle,
    time::timeout,
};

const AUTH_TIMEOUT: Duration = Duration::from_secs(3);
const IDLE_TIMEOUT: Duration = Duration::from_secs(120);

/// Owns automation access to one open window. Dropping this value stops the listener and
/// disconnects the client. Closing the window also stops access, even if the app keeps the value.
#[must_use = "keep the session while live automation is enabled"]
pub struct LiveSession {
    endpoint: SocketAddrV4,
    token: String,
    server: JoinHandle<()>,
    _window_task: Task<()>,
    _window_closed: Subscription,
}

impl LiveSession {
    /// Returns the connection descriptor containing the host, port, and temporary token.
    pub fn access_json(&self) -> String {
        json!({
            "host": self.endpoint.ip(),
            "port": self.endpoint.port(),
            "token": self.token,
        })
        .to_string()
    }

    /// Copies the connection descriptor. Call this from an explicit user action.
    pub fn copy_access(&self, cx: &App) {
        cx.write_to_clipboard(ClipboardItem::new_string(self.access_json()));
    }
}

impl Drop for LiveSession {
    fn drop(&mut self) {
        self.server.abort();
    }
}

impl Runner {
    /// Starts an authenticated loopback session on an existing `gpui::open_window` window.
    /// The app should call this only when the user enables automation, and store the returned
    /// session until the user disables it. Every activation creates a fresh connection token.
    pub fn start_live(
        self,
        window: &Window,
        appearance: &Appearance,
        cx: &App,
    ) -> io::Result<LiveSession> {
        let mut random = [0u8; 32];
        getrandom::fill(&mut random).map_err(|error| io::Error::other(error.to_string()))?;
        let token: String = random.iter().map(|byte| format!("{byte:02x}")).collect();
        let listener = std::net::TcpListener::bind((Ipv4Addr::LOCALHOST, 0))?;
        let endpoint = SocketAddrV4::new(Ipv4Addr::LOCALHOST, listener.local_addr()?.port());
        listener.set_nonblocking(true)?;
        let runtime = runtime()?;
        let listener = {
            let _guard = runtime.enter();
            TcpListener::from_std(listener)?
        };
        let (requests, mut incoming) = mpsc::channel::<WindowRequest>(1);
        let server = runtime.spawn(serve(listener, token.clone(), requests));

        let design_system_revision = appearance.source().revision.clone();
        let window_task = window.spawn(cx, async move |cx| {
            let mut current = None::<(u64, Automation)>;
            while let Some(request) = incoming.recv().await {
                if current
                    .as_ref()
                    .is_some_and(|(client, _)| *client != request.client)
                {
                    current = None;
                }
                let result = cx
                    .update(|window, cx| {
                        if window.has_active_dialog(cx) || window.has_active_sheet(cx) {
                            current = None;
                            return Err("dialog_open");
                        }
                        let (_, automation) = current
                            .get_or_insert_with(|| (request.client, self.live_automation(window)));
                        self.respond(
                            request.command,
                            automation,
                            &design_system_revision,
                            window,
                            cx,
                            false,
                        )
                    })
                    .unwrap_or(Err("window_closed"));
                let _ = request.reply.send(result);
            }
        });
        let window_id = window.window_handle().window_id();
        let abort = server.abort_handle();
        let window_closed = cx.on_window_closed(move |_, closed| {
            if closed == window_id {
                abort.abort();
            }
        });
        Ok(LiveSession {
            endpoint,
            token,
            server,
            _window_task: window_task,
            _window_closed: window_closed,
        })
    }
}

fn runtime() -> io::Result<&'static Runtime> {
    static RUNTIME: OnceLock<io::Result<Runtime>> = OnceLock::new();
    RUNTIME
        .get_or_init(|| {
            Builder::new_multi_thread()
                .worker_threads(1)
                .enable_all()
                .build()
        })
        .as_ref()
        .map_err(|error| io::Error::new(error.kind(), error.to_string()))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Request {
    id: u64,
    token: String,
    command: Command,
}

struct WindowRequest {
    client: u64,
    command: Command,
    reply: oneshot::Sender<Reply>,
}

async fn serve(listener: TcpListener, token: String, requests: mpsc::Sender<WindowRequest>) {
    for client in 0.. {
        let Ok((stream, _)) = listener.accept().await else {
            break;
        };
        let _ = serve_client(stream, client, &token, &requests).await;
    }
}

async fn serve_client(
    mut stream: TcpStream,
    client: u64,
    token: &str,
    requests: &mpsc::Sender<WindowRequest>,
) -> io::Result<()> {
    let (reader, mut writer) = stream.split();
    let mut reader = BufReader::new(reader);
    let mut line = Vec::new();
    let mut read_timeout = AUTH_TIMEOUT;
    loop {
        line.clear();
        let mut limited = (&mut reader).take(MAX_LINE as u64);
        let Ok(read) = timeout(read_timeout, limited.read_until(b'\n', &mut line)).await else {
            return Ok(());
        };
        if read? == 0 {
            return Ok(());
        }
        let request = line
            .ends_with(b"\n")
            .then(|| serde_json::from_slice::<Request>(&line));
        let (id, result, close) = match request {
            Some(Ok(request)) if bool::from(request.token.as_bytes().ct_eq(token.as_bytes())) => {
                read_timeout = IDLE_TIMEOUT;
                let (result, close) = match request.command {
                    Command::Close => (Ok(json!({ "closed": true })), true),
                    command => {
                        let (reply, response) = oneshot::channel();
                        if requests
                            .send(WindowRequest {
                                client,
                                command,
                                reply,
                            })
                            .await
                            .is_err()
                        {
                            return Ok(());
                        }
                        let Ok(result) = response.await else {
                            return Ok(());
                        };
                        (result, false)
                    }
                };
                (Some(request.id), result, close)
            }
            Some(Ok(request)) => (Some(request.id), Err("unauthorized"), true),
            _ => (None, Err("invalid_request"), true),
        };
        let reply = response(id, result);
        timeout(
            AUTH_TIMEOUT,
            writer.write_all(format!("{reply}\n").as_bytes()),
        )
        .await??;
        if close {
            return Ok(());
        }
    }
}
