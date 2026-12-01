use crate::SqlWorkspace;
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::*;
use reddb_gpui::automation::{LiveSession, Runner};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};

pub(super) const WORKSPACE_SCOPE: &str = "sql-workspace";

#[derive(Default)]
pub(super) enum Mode {
    #[default]
    Off,
    Unavailable,
    On(LiveSession),
}

impl Mode {
    pub(super) fn controls(
        &self,
        appearance: &Appearance,
        cx: &mut Context<SqlWorkspace>,
    ) -> impl IntoElement + use<> {
        let active = matches!(self, Self::On(_));
        let label = if active {
            "Desativar modo agente"
        } else {
            "Ativar modo agente"
        };
        let toggle = appearance
            .button("toggle-live-agent", label, ButtonStyle::Outline, None)
            .toggled(active)
            .on_click(cx.listener(|view, _, window, cx| {
                view.agent_mode = if matches!(view.agent_mode, Self::On(_)) {
                    Self::Off
                } else {
                    Runner::new("red-ui-pilot", WORKSPACE_SCOPE)
                        .allow_clicks(
                            [
                                "open-connection-entry",
                                "manage-connections",
                                "back-to-connect",
                                "return-to-workspace",
                            ]
                            .into_iter()
                            .map(ElementId::from)
                            .chain(
                                [0_usize, 1, 3, 4, 5, 6, 7]
                                    .map(|id| ("rail-destination", id).into()),
                            ),
                        )
                        .start_live(window, &view.appearance, cx)
                        .map_or(Self::Unavailable, Self::On)
                };
                cx.notify();
            }));
        div()
            .flex()
            .items_center()
            .gap(appearance.spacing().gap())
            .child(toggle)
            .when(active, |group| {
                group.child(
                    appearance
                        .button(
                            "copy-live-agent",
                            "Copiar acesso",
                            ButtonStyle::Outline,
                            None,
                        )
                        .on_click(cx.listener(|view, _, _, cx| {
                            if let Self::On(session) = &view.agent_mode {
                                session.copy_access(cx);
                            }
                        })),
                )
            })
            .when(matches!(self, Self::Unavailable), |group| {
                group.child(
                    appearance
                        .text(TextRole::Caption)
                        .id("live-agent-error")
                        .role(Role::Status)
                        .text_color(appearance.palette().danger.gpui())
                        .child("Falha ao ativar o modo agente."),
                )
            })
    }
}
