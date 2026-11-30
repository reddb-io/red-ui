use super::store::{Profile, ProfileDraft};
use super::vault::{Change, Credential};
use crate::SqlWorkspace;
use gpui_kit::component::{Disableable, WindowExt as _, input::InputState};
use gpui_kit::prelude::FluentBuilder as _;
use gpui_kit::{
    App, AppContext, ClickEvent, Context, Entity, Focusable, InteractiveElement, IntoElement,
    ParentElement, Render, Role, StatefulInteractiveElement, Styled, TestSupportExt, WeakEntity,
    Window, div,
};
use reddb_gpui::base::{Checkbox, CheckboxState};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};

pub(super) struct ProfileForm {
    appearance: Appearance,
    owner: WeakEntity<SqlWorkspace>,
    id: Option<u64>,
    name: Entity<InputState>,
    address: Entity<InputState>,
    http_address: Entity<InputState>,
    http_tls_ca: Entity<InputState>,
    tls_ca: Entity<InputState>,
    token: Entity<InputState>,
    username: Entity<InputState>,
    password: Entity<InputState>,
    remember: bool,
    saving: bool,
    error: Option<String>,
}

impl ProfileForm {
    pub(super) fn open(
        profile: Option<Profile>,
        appearance: Appearance,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) {
        let name = profile
            .as_ref()
            .map(|item| item.name.as_str())
            .unwrap_or_default();
        let address = profile
            .as_ref()
            .map(|item| item.address.as_str())
            .unwrap_or_default();
        let id = profile.as_ref().map(|item| item.id);
        let remember = profile.as_ref().is_some_and(Profile::remembered);
        let http_address = profile
            .as_ref()
            .and_then(|item| item.http_address.as_deref())
            .unwrap_or_default();
        let http_tls_ca = profile
            .as_ref()
            .and_then(|item| item.http_tls_ca.as_deref())
            .map(|path| path.to_string_lossy())
            .unwrap_or_default();
        let tls_ca = profile
            .as_ref()
            .and_then(|item| item.tls_ca.as_deref())
            .map(|path| path.to_string_lossy())
            .unwrap_or_default();
        let owner = cx.entity().downgrade();
        let form = cx.new(|cx| Self {
            appearance: appearance.clone(),
            owner,
            id,
            name: cx.new(|cx| InputState::new(window, cx).default_value(name)),
            address: cx.new(|cx| {
                InputState::new(window, cx)
                    .placeholder("red://localhost:5050")
                    .default_value(address)
            }),
            http_address: cx.new(|cx| {
                InputState::new(window, cx)
                    .placeholder("https://servidor:443")
                    .default_value(http_address)
            }),
            http_tls_ca: cx
                .new(|cx| InputState::new(window, cx).default_value(http_tls_ca.as_ref())),
            tls_ca: cx.new(|cx| InputState::new(window, cx).default_value(tls_ca.as_ref())),
            token: cx.new(|cx| InputState::new(window, cx).masked(true)),
            username: cx.new(|cx| InputState::new(window, cx)),
            password: cx.new(|cx| InputState::new(window, cx).masked(true)),
            remember,
            saving: false,
            error: None,
        });
        let title = if id.is_some() {
            "Editar conexão RedDB"
        } else {
            "Nova conexão RedDB"
        };
        let name_focus = form.read(cx).name.read(cx).focus_handle(cx);
        appearance.open_dialog(window, cx, title, move |_| form.clone());
        name_focus.focus(window, cx);
    }

    fn save(&mut self, _: &ClickEvent, window: &mut Window, cx: &mut Context<Self>) {
        if self.saving {
            return;
        }
        let result = ProfileDraft::validate(
            self.name.read(cx).value().as_str(),
            self.address.read(cx).value().as_str(),
            self.token.read(cx).value().as_str(),
        )
        .and_then(|draft| draft.with_http(self.http_address.read(cx).value().as_str()))
        .and_then(|draft| draft.with_http_tls_ca(self.http_tls_ca.read(cx).value().as_str()))
        .and_then(|draft| draft.with_tls_ca(self.tls_ca.read(cx).value().as_str()));
        let mut draft = match result {
            Ok(draft) => draft,
            Err(error) => {
                self.finish(Err(error), window, cx);
                return;
            }
        };
        let username = self.username.read(cx).value().trim().to_owned();
        let password = self.password.read(cx).value().to_string();
        if username.is_empty() && password.is_empty() {
            draft.credential = match draft.token.as_ref().filter(|_| self.remember) {
                Some(token) => Change::Save(Credential::Token(token.clone())),
                None if !self.remember => Change::Forget,
                None => Change::Keep,
            };
            self.finish(Ok(draft), window, cx);
            return;
        }
        let login = (|| {
            if username.is_empty() || password.is_empty() || draft.token.is_some() {
                return Err("Preencha usuário e senha ou informe um token de sessão.".to_owned());
            }
            let http = crate::api::endpoint(draft.http_address.as_deref().unwrap_or_default())?;
            let wire = crate::query::endpoint(&draft.address)?;
            if !super::matching_http_host(&wire, &http) {
                return Err(
                    "Para entrar com senha, a API HTTP e o RedWire precisam usar o mesmo host."
                        .to_owned(),
                );
            }
            crate::query::validate_token(&wire, "session")?;
            if !crate::api::ServerApi::accepts_credentials(&http) {
                return Err("Use HTTPS para entrar em um RedDB remoto.".to_owned());
            }
            crate::api::ServerApi::new(http, None).with_ca_file(draft.http_tls_ca.as_deref())
        })();
        let api = match login {
            Ok(api) => api,
            Err(error) => {
                self.finish(Err(error), window, cx);
                return;
            }
        };
        self.saving = true;
        self.error = None;
        draft.credential = if self.remember {
            Change::Save(Credential::Login {
                username: username.clone(),
                password: password.clone(),
            })
        } else {
            Change::Forget
        };
        self.password
            .update(cx, |field, cx| field.set_value("", window, cx));
        cx.notify();
        let task = crate::query::worker().spawn_blocking(move || api.login(&username, &password));
        cx.spawn_in(window, async move |owner, cx| {
            let result = task
                .await
                .map_err(|_| "O login foi interrompido.".to_owned())
                .and_then(|result| result)
                .map(|token| {
                    draft.token = Some(token);
                    draft
                });
            let _ = cx
                .update(|window, cx| owner.update(cx, |view, cx| view.finish(result, window, cx)));
        })
        .detach();
    }

    fn finish(
        &mut self,
        result: Result<ProfileDraft, String>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.saving = false;
        let result = result.and_then(|draft| {
            self.owner
                .update(cx, |workspace, cx| {
                    workspace.save_profile(self.id, draft, cx)
                })
                .map_err(|error| error.to_string())?
        });
        match result {
            Ok(()) => window.close_dialog(cx),
            Err(error) => {
                self.error = Some(error);
                cx.notify();
            }
        }
    }
}

impl Render for ProfileForm {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spacing();
        let form = cx.entity().downgrade();
        let field = |id, label, input: &Entity<InputState>| {
            div()
                .flex()
                .flex_col()
                .gap(s.gap())
                .child(a.text(TextRole::Caption).child(label))
                .child(a.field(id, input, label))
        };
        div()
            .w_full()
            .flex()
            .flex_col()
            .gap(s.layout_gap())
            .child(field("connection-name", "Nome", &self.name))
            .child(field(
                "connection-address",
                "Endereço RedWire",
                &self.address,
            ))
            .child(field(
                "connection-http-address",
                "API HTTP do mesmo RedDB (opcional)",
                &self.http_address,
            ))
            .child(field(
                "connection-http-tls-ca",
                "Arquivo PEM da CA privada para HTTPS (opcional)",
                &self.http_tls_ca,
            ))
            .child(field(
                "connection-tls-ca",
                "Arquivo PEM da CA privada para reds:// (opcional)",
                &self.tls_ca,
            ))
            .child(field(
                "connection-token",
                "Token da sessão (opcional)",
                &self.token,
            ))
            .child(field(
                "connection-username",
                "Usuário (login opcional)",
                &self.username,
            ))
            .child(field("connection-password", "Senha", &self.password))
            .child(
                Checkbox::new(
                    a,
                    "remember-connection",
                    "Guardar credencial no cofre do Windows",
                    if self.remember {
                        CheckboxState::Checked
                    } else {
                        CheckboxState::Unchecked
                    },
                )
                .disabled(self.saving)
                .on_change(move |state, _, cx| {
                    let _ = form.update(cx, |view, cx| {
                        view.remember = *state == CheckboxState::Checked;
                        cx.notify();
                    });
                }),
            )
            .when_some(self.error.as_ref(), |form, error| {
                form.child(
                    a.text(TextRole::Caption)
                        .id("connection-form-error")
                        .test_support()
                        .role(Role::Alert)
                        .aria_label(error.clone())
                        .text_color(a.palette().danger.gpui())
                        .child(error.clone()),
                )
            })
            .child(
                div()
                    .flex()
                    .justify_end()
                    .gap(s.gap())
                    .child(
                        a.button("cancel-connection", "Cancelar", ButtonStyle::Outline, None)
                            .on_click(|_, window, cx: &mut App| window.close_dialog(cx)),
                    )
                    .child(
                        a.button(
                            "save-connection",
                            if self.saving { "Entrando…" } else { "Salvar" },
                            ButtonStyle::Primary,
                            None,
                        )
                        .disabled(self.saving)
                        .on_click(cx.listener(Self::save)),
                    ),
            )
    }
}
