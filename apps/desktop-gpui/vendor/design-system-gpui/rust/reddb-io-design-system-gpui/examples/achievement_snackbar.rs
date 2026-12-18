use reddb_design_system_gpui::{
    Appearance, ButtonStyle, IconName, Scheme, TextRole,
    base::{
        Avatar, AvatarSize, Select, SelectOption, Snackbar, SnackbarMotion, SnackbarPosition,
        SnackbarPresentation, Tone,
    },
    gpui::{
        AnyElement, AppContext as _, Context, FocusHandle, Image, ImageFormat,
        InteractiveElement as _, IntoElement, ObjectFit, ParentElement as _, Render, Role,
        StatefulInteractiveElement as _, Styled as _, StyledImage as _, Subscription, Task,
        TestSupportExt as _, TitlebarOptions, Window, WindowBounds, WindowOptions,
        base::Disableable as _, div, img, open_window, px, size,
    },
};
use std::{
    sync::Arc,
    time::{Duration, Instant},
};

const LIFETIME: Duration = Duration::from_secs(6);
const FADE: Duration = Snackbar::TRANSITION;
const POSITIONS: [(&str, SnackbarPosition); 6] = [
    ("Topo · esquerda", SnackbarPosition::TopStart),
    ("Topo · centro", SnackbarPosition::TopCenter),
    ("Topo · direita", SnackbarPosition::TopEnd),
    ("Base · esquerda", SnackbarPosition::BottomStart),
    ("Base · centro", SnackbarPosition::BottomCenter),
    ("Base · direita", SnackbarPosition::BottomEnd),
];
const MOTIONS: [(&str, SnackbarMotion); 6] = [
    ("Automática", SnackbarMotion::Auto),
    ("De cima", SnackbarMotion::FromTop),
    ("De baixo", SnackbarMotion::FromBottom),
    ("Da esquerda", SnackbarMotion::FromLeft),
    ("Da direita", SnackbarMotion::FromRight),
    ("Só transparência", SnackbarMotion::Fade),
];

#[derive(Clone, Copy, Debug, PartialEq)]
enum Notice {
    Hidden,
    Visible,
    Leaving,
}

#[derive(Clone, Copy, Debug, PartialEq)]
enum Operation {
    Exporting,
    Progress,
    Unstable,
    Failed,
    Recovered,
}
impl Operation {
    fn notice(self) -> (Tone, &'static str) {
        match self {
            Self::Exporting => (Tone::Info, "Exportação em andamento"),
            Self::Progress => (Tone::Info, "Exportando 2 de 3 coleções"),
            Self::Unstable => (Tone::Warning, "Conexão instável"),
            Self::Failed => (Tone::Danger, "Falha ao salvar"),
            Self::Recovered => (Tone::Success, "Consulta salva"),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Visual {
    Eye,
    Chevron,
    Picture,
    Avatar,
    Initials,
}

impl Visual {
    fn next(self) -> Self {
        match self {
            Self::Eye => Self::Chevron,
            Self::Chevron => Self::Picture,
            Self::Picture => Self::Avatar,
            Self::Avatar => Self::Initials,
            Self::Initials => Self::Eye,
        }
    }
    fn label(self) -> &'static str {
        match self {
            Self::Eye => "Olho",
            Self::Chevron => "Seta",
            Self::Picture => "Imagem",
            Self::Avatar => "Avatar",
            Self::Initials => "Iniciais",
        }
    }
}

struct Achievement {
    visual: Visual,
    position: Select,
    motion: Select,
    _settings: [Subscription; 2],
    play: usize,
    preview_started: Option<Instant>,
    preview_image: Arc<Image>,
    portrait: Arc<Image>,
    operation: Option<Operation>,
    appearance: Appearance,
    saved: bool,
    detail: bool,
    notice: Notice,
    view_action: FocusHandle,
    heading: FocusHandle,
    operation_heading: FocusHandle,
    hovered: bool,
    remaining: Duration,
    deadline: Option<Instant>,
    timer: Option<Task<()>>,
}

impl Achievement {
    fn new(appearance: Appearance, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let position = Select::new(
            &appearance,
            POSITIONS.map(|(label, _)| SelectOption::new(label, label)),
            window,
            cx,
        );
        let motion = Select::new(
            &appearance,
            MOTIONS.map(|(label, _)| SelectOption::new(label, label)),
            window,
            cx,
        );
        position
            .selection()
            .set_value(Some("Base · centro"), window, cx);
        motion.selection().set_value(Some("Automática"), window, cx);
        let settings = [
            position
                .selection()
                .on_change(window, cx, |v: &mut Self, _, w, cx| v.save(w, cx)),
            motion
                .selection()
                .on_change(window, cx, |v: &mut Self, _, w, cx| v.save(w, cx)),
        ];
        let view_action = cx.focus_handle();
        cx.on_focus(&view_action, window, |v, w, cx| v.schedule(w, cx))
            .detach();
        cx.on_blur(&view_action, window, |v, w, cx| v.schedule(w, cx))
            .detach();
        cx.observe_window_activation(window, |v, w, cx| v.schedule(w, cx))
            .detach();
        Self {
            appearance,
            operation: None,
            visual: Visual::Eye,
            position,
            motion,
            _settings: settings,
            play: 0,
            preview_started: None,
            preview_image: Arc::new(Image::from_bytes(
                ImageFormat::Png,
                include_bytes!("achievement-preview.png").to_vec(),
            )),
            portrait: Arc::new(Image::from_bytes(
                ImageFormat::Png,
                include_bytes!("achievement-avatar.png").to_vec(),
            )),
            saved: false,
            detail: false,
            notice: Notice::Hidden,
            view_action,
            heading: cx.focus_handle(),
            operation_heading: cx.focus_handle(),
            hovered: false,
            remaining: LIFETIME,
            deadline: None,
            timer: None,
        }
    }

    fn avatar(&self) -> Avatar {
        Avatar::new(&self.appearance, "avatar", "Ana Lima", "AL")
            .size(AvatarSize::Small)
            .source(self.portrait.clone())
    }

    fn action_visual(&self) -> Option<AnyElement> {
        let a = &self.appearance;
        Some(match self.visual {
            Visual::Eye => return None,
            Visual::Chevron => IconName::ChevronDown
                .render(a.text_size(TextRole::Body))
                .into_any_element(),
            Visual::Picture => img(self.preview_image.clone())
                .size_full()
                .object_fit(ObjectFit::Cover)
                .into_any_element(),
            Visual::Avatar => self.avatar().into_any_element(),
            Visual::Initials => "RD".into_any_element(),
        })
    }

    // Resuming uses the time left before hover, keyboard focus, or window deactivation.
    fn schedule(&mut self, window: &Window, cx: &mut Context<Self>) {
        if self.notice != Notice::Visible {
            return;
        }
        let now = cx.background_executor().now();
        if let Some(deadline) = self.deadline.take() {
            self.remaining = deadline.saturating_duration_since(now);
        }
        self.timer = None;
        if self.hovered || self.view_action.is_focused(window) || !window.is_window_active() {
            return;
        }
        self.deadline = Some(now + self.remaining);
        let wait = cx.background_executor().timer(self.remaining);
        self.timer = Some(cx.spawn(async move |view, cx| {
            wait.await;
            let _ = view.update(cx, |v, cx| v.dismiss(cx));
        }));
    }

    fn save(&mut self, window: &Window, cx: &mut Context<Self>) {
        self.play = self.play.wrapping_add(1);
        self.preview_started = None;
        self.saved = true;
        self.notice = Notice::Visible;
        self.deadline = None;
        self.remaining = LIFETIME;
        self.schedule(window, cx);
        cx.notify();
    }

    fn dismiss(&mut self, cx: &mut Context<Self>) {
        self.timer = None;
        self.deadline = None;
        self.hovered = false;
        if self.notice == Notice::Hidden || cx.reduce_motion() {
            self.notice = Notice::Hidden;
        } else {
            self.notice = Notice::Leaving;
            let fade = cx.background_executor().timer(FADE);
            self.timer = Some(cx.spawn(async move |view, cx| {
                fade.await;
                let _ = view.update(cx, |v, cx| {
                    v.notice = Notice::Hidden;
                    cx.notify();
                });
            }));
        }
        cx.notify();
    }

    fn open(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.detail = true;
        self.dismiss(cx);
        self.heading.focus(window, cx);
        cx.notify();
    }
}

impl Render for Achievement {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let gap = a.spatial().gap_md();
        let label = if self.detail {
            "Conquista"
        } else if self.saved {
            "Consulta salva"
        } else {
            "Consulta"
        };
        let title = if self.detail {
            "Primeira consulta salva"
        } else {
            "Pedidos recentes"
        };
        let mut card = a
            .panel()
            .p(a.spatial().layout_gap_md())
            .gap(gap)
            .child(
                a.text(TextRole::Caption)
                    .text_color(a.palette().muted.gpui())
                    .child(label),
            )
            .child(
                div()
                    .id("achievement-title")
                    .track_focus(&self.heading)
                    .role(Role::Heading)
                    .aria_label(title)
                    .child(a.text(TextRole::Heading).child(title)),
            );
        if !self.detail {
            card = card.child(
                div()
                    .flex()
                    .gap(gap)
                    .child(div().flex_1().min_w_0().child(self.position.render(
                        a,
                        "position",
                        "Posição",
                    )))
                    .child(
                        div()
                            .flex_1()
                            .min_w_0()
                            .child(self.motion.render(a, "motion", "Entrada")),
                    ),
            );
        }
        let mut actions = div().flex().flex_wrap().gap(gap);
        if self.detail {
            card = card.child(
                a.text(TextRole::Body)
                    .child("Pedidos recentes entrou nos seus favoritos."),
            );
            actions = actions.child(
                a.button("back", "Voltar", ButtonStyle::Outline, None)
                    .on_click(cx.listener(|v, _, w, cx| {
                        v.detail = false;
                        v.heading.focus(w, cx);
                        cx.notify();
                    })),
            );
        } else {
            actions = actions.child(
                a.button(
                    "save",
                    if self.saved {
                        "Repetir aviso"
                    } else {
                        "Salvar consulta"
                    },
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(|v, _, w, cx| v.save(w, cx))),
            );
            if cx.reduce_motion() {
                actions = actions.child(
                    a.button("preview-entry", "Ver animação", ButtonStyle::Outline, None)
                        .on_click(cx.listener(|v, _, w, cx| {
                            v.save(w, cx);
                            v.preview_started = Some(cx.background_executor().now());
                        })),
                );
            }
            actions = actions.child(
                a.button(
                    "visual",
                    format!("Trocar visual · {}", self.visual.label()),
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(|v, _, w, cx| {
                    v.visual = v.visual.next();
                    v.save(w, cx);
                })),
            );
            if self.saved && self.notice == Notice::Hidden {
                actions = actions.child(
                    a.button("details", "Ver detalhes", ButtonStyle::Primary, None)
                        .on_click(cx.listener(|v, _, w, cx| v.open(w, cx))),
                );
            }
        }
        let mut slot = div()
            .id("snackbar-preview")
            .test_support()
            .relative()
            .w_full()
            .overflow_hidden()
            .border_1()
            .border_color(a.palette().border.gpui())
            .flex()
            .justify_center()
            .items_center()
            .h(a.spatial().control_height_md() * 5.);
        if self.notice != Notice::Hidden {
            let leaving = self.notice == Notice::Leaving;
            let action = match self.action_visual() {
                Some(visual) => Snackbar::visual_action(
                    a,
                    "view",
                    "Ver conquista",
                    ButtonStyle::Primary,
                    visual,
                    cx,
                ),
                None => Snackbar::view_action(a, "view", "Ver conquista", ButtonStyle::Primary, cx),
            }
            .tab_stop(!leaving)
            .disabled(leaving)
            .track_focus(&self.view_action)
            .on_click(cx.listener(|v, _, w, cx| v.open(w, cx)));
            let position = POSITIONS
                .iter()
                .find(|(label, _)| {
                    self.position
                        .selection()
                        .value(cx)
                        .is_some_and(|v| v.as_ref() == *label)
                })
                .map_or(SnackbarPosition::BottomCenter, |(_, pos)| *pos);
            let motion = MOTIONS
                .iter()
                .find(|(label, _)| {
                    self.motion
                        .selection()
                        .value(cx)
                        .is_some_and(|v| v.as_ref() == *label)
                })
                .map_or(SnackbarMotion::Auto, |(_, motion)| *motion);
            let hover = cx.listener(|v: &mut Self, hovered: &bool, w, cx| {
                v.hovered = *hovered;
                v.schedule(w, cx);
            });
            let pill = Snackbar::new(
                a,
                ("achievement-notice", self.play),
                "Conquista desbloqueada",
            )
            .tone(Tone::Success)
            .action(action)
            .position(position)
            .motion(motion)
            .leaving(leaving);
            let pill = if let Some(start) = self.preview_started.filter(|_| !leaving) {
                let elapsed = cx
                    .background_executor()
                    .now()
                    .saturating_duration_since(start);
                if elapsed < Snackbar::ENTRANCE {
                    window.request_animation_frame();
                }
                pill.entrance_frame(elapsed.div_duration_f32(Snackbar::ENTRANCE), |pill| {
                    pill.on_hover(hover)
                })
            } else {
                pill.present_with(cx, |pill| pill.on_hover(hover))
            };
            slot = slot.child(pill);
        } else {
            slot = slot.child(a.text(TextRole::Caption).child("Prévia da notificação"));
        }
        let mut triggers = div().flex().flex_wrap().gap(gap);
        for (id, label, operation) in [
            ("export", "Exportar", Operation::Exporting),
            ("connection", "Simular instabilidade", Operation::Unstable),
            ("fail", "Simular falha", Operation::Failed),
        ] {
            triggers = triggers.child(a.button(id, label, ButtonStyle::Outline, None).on_click(
                cx.listener(move |v, _, _, cx| {
                    v.operation = Some(operation);
                    cx.notify();
                }),
            ));
        }
        let scheme = match a.scheme() {
            Scheme::Light => Scheme::Dark,
            Scheme::Dark => Scheme::Light,
        };
        let switch = a
            .button(
                "scheme",
                if scheme == Scheme::Light {
                    "Modo claro"
                } else {
                    "Modo escuro"
                },
                ButtonStyle::Outline,
                None,
            )
            .on_click(cx.listener(move |v, _, _, cx| {
                v.appearance.set_scheme(scheme, cx);
                cx.notify();
            }));
        let mut operations = a
            .panel()
            .p(a.spatial().layout_gap_md())
            .gap(gap)
            .child(
                div()
                    .id("operation-heading")
                    .track_focus(&self.operation_heading)
                    .role(Role::Heading)
                    .aria_label("Avisos operacionais")
                    .child(a.text(TextRole::Heading).child("Avisos operacionais")),
            )
            .child(triggers);
        if let Some(operation) = self.operation {
            let (tone, message) = operation.notice();
            let mut snackbar = Snackbar::new(a, "operation-notice", message)
                .presentation(SnackbarPresentation::Tonal)
                .tone(tone);
            match operation {
                Operation::Exporting => {
                    snackbar = snackbar.action(
                        Snackbar::view_action(
                            a,
                            "progress",
                            "Ver progresso",
                            ButtonStyle::Outline,
                            cx,
                        )
                        .on_click(cx.listener(|v, _, w, cx| {
                            v.operation_heading.focus(w, cx);
                            v.operation = Some(Operation::Progress);
                            cx.notify();
                        })),
                    )
                }
                Operation::Failed => {
                    snackbar = snackbar.action(
                        a.button("retry", "Tentar de novo", ButtonStyle::Outline, None)
                            .rounded(a.spatial().control_height_md() / 2.)
                            .on_click(cx.listener(|v, _, w, cx| {
                                v.operation_heading.focus(w, cx);
                                v.operation = Some(Operation::Recovered);
                                cx.notify();
                            })),
                    )
                }
                _ => {}
            }
            if operation == Operation::Progress {
                snackbar = snackbar.leading(self.avatar());
            }
            operations = operations.child(div().flex().justify_center().child(snackbar));
        }
        a.canvas()
            .size_full()
            .flex()
            .items_center()
            .justify_center()
            .p(a.control_inset())
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(a.control_inset())
                    .w_full()
                    .max_w(px(432.))
                    .child(div().flex().justify_end().child(switch))
                    .child(card.child(actions))
                    .child(slot)
                    .child(operations),
            )
    }
}

fn main() {
    reddb_design_system_gpui::run(Scheme::Light, |cx, a| {
        open_window(
            WindowOptions {
                titlebar: Some(TitlebarOptions {
                    title: Some("Conquistas · RedDB".into()),
                    ..Default::default()
                }),
                window_bounds: Some(WindowBounds::centered(None, size(px(540.), px(680.)), cx)),
                ..Default::default()
            },
            cx,
            |w, cx| cx.new(|cx| Achievement::new(a, w, cx)),
        )
        .expect("open achievement snackbar");
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit();
            }
        })
        .detach();
        cx.activate(true);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use reddb_design_system_gpui::gpui::{self, HeadlessAppContext, test::TestWindowExt as _};
    use std::sync::Arc;

    #[test]
    fn unlock_open_replay_and_expire() {
        let mut app = HeadlessAppContext::with_asset_source(
            gpui::platform::current_platform(true).text_system(),
            Arc::new(reddb_design_system_gpui::Assets),
        );
        let (handle, view) = app.update(|cx| {
            let a = Appearance::initialize(cx, Scheme::Dark);
            open_window(
                WindowOptions {
                    window_bounds: Some(WindowBounds::centered(None, size(px(540.), px(680.)), cx)),
                    ..Default::default()
                },
                cx,
                |w, cx| cx.new(|cx| Achievement::new(a, w, cx)),
            )
            .unwrap()
        });
        app.update_window(handle, |_, w, cx| {
            w.activate_window();
            w.render_frame(cx);
            w.click("save", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, w, cx| {
            assert_eq!(view.read(cx).notice, Notice::Visible);
            view.read(cx).view_action.clone().focus(w, cx);
        })
        .unwrap();
        app.advance_clock(LIFETIME + FADE);
        app.update_window(handle, |_, w, cx| {
            assert_eq!(view.read(cx).notice, Notice::Visible);
            w.render_frame(cx);
            w.press("enter", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, w, cx| {
            assert!(view.read(cx).detail);
            assert!(view.read(cx).heading.is_focused(w));
            w.render_frame(cx);
            w.click("back", cx);
            w.render_frame(cx);
            w.click("save", cx);
        })
        .unwrap();
        app.advance_clock(Duration::from_secs(5));
        app.update_window(handle, |_, w, cx| {
            w.click("save", cx);
        })
        .unwrap();
        app.advance_clock(Duration::from_secs(2));
        app.update(|cx| assert_eq!(view.read(cx).notice, Notice::Visible));
        app.advance_clock(LIFETIME);
        app.advance_clock(FADE);
        app.update_window(handle, |_, w, cx| {
            assert_eq!(view.read(cx).notice, Notice::Hidden);
            w.render_frame(cx);
            w.click("details", cx);
            assert!(view.read(cx).detail);
            for scheme in [Scheme::Dark, Scheme::Light] {
                assert_eq!(view.read(cx).appearance.scheme(), scheme);
                for (id, expected) in [
                    ("export", Operation::Exporting),
                    ("progress", Operation::Progress),
                    ("connection", Operation::Unstable),
                    ("fail", Operation::Failed),
                    ("retry", Operation::Recovered),
                ] {
                    w.render_frame(cx);
                    w.click(id, cx);
                    assert_eq!(view.read(cx).operation, Some(expected));
                }
                w.render_frame(cx);
                for visual in [
                    Visual::Chevron,
                    Visual::Picture,
                    Visual::Avatar,
                    Visual::Initials,
                    Visual::Eye,
                ] {
                    w.render_frame(cx);
                    w.click("back", cx);
                    w.render_frame(cx);
                    w.click("visual", cx);
                    assert_eq!(view.read(cx).visual, visual);
                    assert_eq!(view.read(cx).notice, Notice::Visible);
                    w.render_frame(cx);
                    view.read(cx).view_action.clone().focus(w, cx);
                    w.press("enter", cx);
                    assert!(view.read(cx).detail);
                    assert!(view.read(cx).heading.is_focused(w));
                }
                w.render_frame(cx);
                w.click("scheme", cx);
            }
        })
        .unwrap();
        for (label, position) in POSITIONS {
            app.update_window(handle, |_, w, cx| {
                view.update(cx, |v, cx| {
                    v.position.selection().set_value(Some(label), w, cx);
                    v.save(w, cx);
                });
                w.render_frame(cx);
            })
            .unwrap();
            app.advance_clock(Snackbar::ENTRANCE + Duration::from_millis(20));
            app.update_window(handle, |_, w, cx| {
                w.render_frame(cx);
                let frame = w.find("snackbar-preview").bounds();
                let pill = w.find(("achievement-notice", view.read(cx).play)).bounds();
                let left = pill.left() - frame.left();
                let right = frame.right() - pill.right();
                let top = pill.top() - frame.top();
                let bottom = frame.bottom() - pill.bottom();
                match position {
                    SnackbarPosition::TopStart | SnackbarPosition::BottomStart => {
                        assert!(left < right)
                    }
                    SnackbarPosition::TopEnd | SnackbarPosition::BottomEnd => assert!(right < left),
                    _ => assert!((left - right).abs() < px(2.)),
                }
                assert_eq!(top < bottom, label.starts_with("Topo"));
            })
            .unwrap();
        }
        app.update_window(handle, |_, w, cx| {
            cx.set_reduce_motion(true);
            view.update(cx, |v, cx| {
                v.detail = false;
                v.save(w, cx);
            });
            w.render_frame(cx);
        })
        .unwrap();
        let top = |app: &mut HeadlessAppContext| {
            app.update_window(handle, |_, w, cx| {
                w.render_frame(cx);
                w.find(("achievement-notice", view.read(cx).play))
                    .bounds()
                    .top()
            })
            .unwrap()
        };
        let rest = top(&mut app);
        app.update_window(handle, |_, w, cx| w.click("preview-entry", cx))
            .unwrap();
        let first = top(&mut app);
        app.advance_clock(Duration::from_millis(70));
        let during = top(&mut app);
        app.advance_clock(Snackbar::ENTRANCE);
        assert!(first > during && during > rest);
        assert_eq!(top(&mut app), rest);
        app.update_window(handle, |_, w, cx| w.click("save", cx))
            .unwrap();
        assert_eq!(top(&mut app), rest);
    }
}
