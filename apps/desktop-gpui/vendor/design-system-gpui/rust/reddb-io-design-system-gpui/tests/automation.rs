#![cfg(feature = "test-support")]

use reddb_design_system_gpui::automation::{Action, Automation, Error, Observation, Target};
use reddb_design_system_gpui::gpui::component::Disableable;
use reddb_design_system_gpui::gpui::test::TestQueryExt;
use reddb_design_system_gpui::gpui::{
    self, AnyWindowHandle, AppContext, Bounds, Context, Entity, HeadlessAppContext,
    InteractiveElement, IntoElement, ParentElement, Render, Role, StatefulInteractiveElement,
    Styled, TestSupportExt, Window, WindowBounds, WindowOptions, div, point, px, size,
};
use reddb_design_system_gpui::{Appearance, ButtonStyle, Scheme};
use std::sync::Arc;

struct Counter {
    appearance: Appearance,
    count: u32,
}

impl Render for Counter {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let total = format!("Total: {}", self.count);
        self.appearance
            .canvas()
            .size_full()
            .flex()
            .flex_col()
            .child(
                div()
                    .id("counter")
                    .test_support()
                    .flex()
                    .flex_col()
                    .child(
                        self.appearance
                            .button("increment", "Adicionar item", ButtonStyle::Primary, None)
                            .on_click(cx.listener(|view, _, _, cx| {
                                view.count += 1;
                                cx.notify();
                            })),
                    )
                    .child(
                        self.appearance
                            .button("unavailable", "Adicionar item", ButtonStyle::Outline, None)
                            .disabled(true),
                    )
                    .child(
                        div()
                            .id("total")
                            .test_support()
                            .role(Role::Status)
                            .aria_label(total.clone())
                            .child(total),
                    ),
            )
            .child(self.appearance.button(
                "outside",
                "Fora do contador",
                ButtonStyle::Outline,
                None,
            ))
    }
}

fn click_target(observation: &Observation) -> Target {
    let mut matches = observation.controls.iter().filter(|control| {
        control.id == "increment"
            && control.role == Some(Role::Button)
            && control.label.as_deref() == Some("Adicionar item")
            && control.can_click
    });
    let target = matches.next().unwrap().target;
    assert!(matches.next().is_none());
    target
}

fn open_counter() -> (HeadlessAppContext, AnyWindowHandle, Entity<Counter>) {
    let text = gpui::platform::current_platform(true).text_system();
    let mut app = HeadlessAppContext::with_asset_source(text, Arc::new(reddb_design_system_gpui::Assets));
    let (handle, counter) = app
        .update(|cx| {
            let appearance = Appearance::initialize(cx, Scheme::Light);
            gpui::open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::Windowed(Bounds {
                        origin: point(px(0.), px(0.)),
                        size: size(px(560.), px(340.)),
                    })),
                    show: false,
                    focus: false,
                    ..Default::default()
                },
                cx,
                |_, cx| {
                    cx.new(|_| Counter {
                        appearance,
                        count: 0,
                    })
                },
            )
        })
        .unwrap();
    (app, handle, counter)
}

#[test]
fn observes_acts_and_verifies_using_the_exported_kit() {
    let (mut app, handle, counter) = open_counter();
    app.update_window(handle, |_, window, cx| {
        let mut automation = Automation::new(window, "counter");
        let before = automation.observe(window, cx).unwrap();
        assert!(
            !before
                .controls
                .iter()
                .any(|control| { control.label.as_deref() == Some("Fora do contador") })
        );
        let disabled = before
            .controls
            .iter()
            .find(|control| control.disabled == Some(true))
            .unwrap();
        assert_eq!(
            automation.act(Action::Click(disabled.target), window, cx),
            Err(Error::NotActionable)
        );

        let target = click_target(&before);
        let verify = |window: &Window, cx: &gpui::App| {
            counter.read(cx).count == 1 && window.try_find_by_label("Total: 1").is_some()
        };
        assert!(!automation.verify(window, cx, verify).unwrap());
        automation.act(Action::Click(target), window, cx).unwrap();
        assert!(automation.verify(window, cx, verify).unwrap());
        assert_eq!(
            automation.act(Action::Click(target), window, cx),
            Err(Error::StaleObservation)
        );

        let after = automation.observe(window, cx).unwrap();
        assert!(after.revision > before.revision);
        let fresh_target = click_target(&after);
        counter.update(cx, |view, cx| {
            view.count = 8;
            cx.notify();
        });
        assert_eq!(
            automation.act(Action::Click(fresh_target), window, cx),
            Err(Error::StaleObservation)
        );
        assert_eq!(counter.read(cx).count, 8);
        assert_eq!(
            Automation::new(window, "missing")
                .observe(window, cx)
                .unwrap_err(),
            Error::ScopeUnavailable
        );
    })
    .unwrap();
}

#[cfg(feature = "live-agent")]
#[test]
fn live_session_can_stop_and_restart_on_the_same_window() {
    use reddb_design_system_gpui::automation::{LiveSession, Runner};
    use serde_json::{Value, json};
    use std::{
        io::{BufRead, BufReader, ErrorKind, Write},
        net::{Ipv4Addr, SocketAddr, TcpStream},
        thread,
        time::{Duration, Instant},
    };

    fn start(
        app: &mut HeadlessAppContext,
        handle: AnyWindowHandle,
        counter: &Entity<Counter>,
    ) -> (LiveSession, SocketAddr, Value) {
        let session = app
            .update_window(handle, |_, window, cx| {
                Runner::new("live-counter", "counter")
                    .allow_clicks(["increment".into()])
                    .allow_live_observation(["total".into(), "outside".into()])
                    .with_details(|_, _, _| panic!("fixture details must stay private"))
                    .start_live(window, &counter.read(cx).appearance, cx)
                    .unwrap()
            })
            .unwrap();
        let access: Value = serde_json::from_str(&session.access_json()).unwrap();
        assert_eq!(access["host"], "127.0.0.1");
        let addr = SocketAddr::from((
            Ipv4Addr::LOCALHOST,
            access["port"].as_u64().unwrap().try_into().unwrap(),
        ));
        (session, addr, access["token"].clone())
    }

    fn connect(addr: SocketAddr) -> BufReader<TcpStream> {
        let stream = TcpStream::connect_timeout(&addr, Duration::from_secs(3)).unwrap();
        stream
            .set_read_timeout(Some(Duration::from_secs(5)))
            .unwrap();
        BufReader::new(stream)
    }

    fn request(
        app: &mut HeadlessAppContext,
        client: &mut BufReader<TcpStream>,
        token: &Value,
        command: Value,
    ) -> Value {
        thread::scope(|scope| {
            let response = scope.spawn(move || {
                let request = json!({ "id": 1, "token": token, "command": command });
                writeln!(client.get_mut(), "{request}").unwrap();
                let mut line = String::new();
                client.read_line(&mut line).unwrap();
                serde_json::from_str(&line).unwrap()
            });
            while !response.is_finished() {
                app.run_until_parked();
                thread::sleep(Duration::from_millis(1));
            }
            response.join().unwrap()
        })
    }

    fn assert_disconnected(client: &mut BufReader<TcpStream>) {
        match client.read_line(&mut String::new()) {
            Ok(0) => {}
            Err(error)
                if matches!(
                    error.kind(),
                    ErrorKind::ConnectionReset | ErrorKind::ConnectionAborted
                ) => {}
            other => panic!("expected disconnection, got {other:?}"),
        }
    }

    fn assert_port_closed(addr: SocketAddr) {
        let deadline = Instant::now() + Duration::from_secs(8);
        loop {
            if let Err(error) = TcpStream::connect_timeout(&addr, Duration::from_secs(3))
                && error.kind() == ErrorKind::ConnectionRefused
            {
                return;
            }
            assert!(Instant::now() < deadline, "listener stayed open");
            thread::sleep(Duration::from_millis(10));
        }
    }

    let (mut app, handle, counter) = open_counter();
    let (session, addr, token) = start(&mut app, handle, &counter);
    let observe = json!({ "op": "observe" });
    let rejection = request(
        &mut app,
        &mut connect(addr),
        &json!("wrong"),
        observe.clone(),
    );
    assert_eq!(rejection["error"], "unauthorized");
    let mut client = connect(addr);
    let reply = request(&mut app, &mut client, &token, observe.clone());
    assert_eq!(reply["ok"], true, "{reply}");
    let frame = &reply["result"];
    let controls = frame["controls"].as_array().unwrap();
    assert_eq!(controls.len(), 2);
    let total = controls
        .iter()
        .find(|entry| entry["id"] == "total")
        .unwrap();
    assert_eq!(total["label"], "Total: 0");
    assert!(total["target"].is_null());
    assert!(frame["details"].is_null());
    let increment = controls
        .iter()
        .find(|entry| entry["id"] == "increment")
        .unwrap();
    let click =
        json!({ "op": "click", "revision": frame["revision"], "target": increment["target"] });
    assert_eq!(
        request(&mut app, &mut client, &token, click)["result"]["dispatched"],
        true
    );
    let frame = request(&mut app, &mut client, &token, observe.clone());
    let fresh_click = json!({ "op": "click", "revision": frame["result"]["revision"], "target": increment["target"] });
    assert_eq!(
        request(&mut app, &mut client, &token, json!({ "op": "close" }))["result"]["closed"],
        true
    );
    assert_disconnected(&mut client);
    let mut client = connect(addr);
    assert_eq!(
        request(&mut app, &mut client, &token, fresh_click)["error"],
        "stale_observation"
    );
    drop(session);
    assert_disconnected(&mut client);
    assert_port_closed(addr);
    assert_eq!(app.update(|cx| counter.read(cx).count), 1);

    let (session, addr, next_token) = start(&mut app, handle, &counter);
    assert_ne!(next_token, token);
    let rejection = request(&mut app, &mut connect(addr), &token, observe.clone());
    assert_eq!(rejection["error"], "unauthorized");
    let mut client = connect(addr);
    let reply = request(&mut app, &mut client, &next_token, observe);
    assert_eq!(reply["ok"], true, "{reply}");
    app.update_window(handle, |_, window, _| window.remove_window())
        .unwrap();
    app.run_until_parked();
    assert_disconnected(&mut client);
    assert_port_closed(addr);
    drop(session);
}
