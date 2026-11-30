use super::Connections;
use crate::SqlWorkspace;
use gpui_kit::component::Disableable as _;
use gpui_kit::{
    AnyElement, Context, Focusable, InteractiveElement, IntoElement, ParentElement, Role,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, IconName, TextRole, base::RadialProgress};

impl Connections {
    pub(crate) fn render_entry(
        &self,
        a: &Appearance,
        cx: &mut Context<SqlWorkspace>,
    ) -> AnyElement {
        let spacing = a.spacing();
        let p = a.palette();
        let content = if let Some(id) = self.pending {
            let label = self
                .profiles
                .iter()
                .find(|profile| profile.id == id)
                .map_or_else(
                    || "Conectando ao RedDB…".to_owned(),
                    |profile| format!("Conectando a {}…", profile.name),
                );
            div()
                .id("connection-opening")
                .test_support()
                .role(Role::Status)
                .aria_label(label.clone())
                .flex()
                .flex_col()
                .items_center()
                .gap(spacing.layout_gap())
                .child(RadialProgress::new(
                    a,
                    "connection-progress",
                    "Abrindo conexão",
                    None,
                ))
                .child(a.text(TextRole::Heading).child(label))
                .child(
                    a.text(TextRole::Body)
                        .text_color(p.muted.gpui())
                        .child("O workspace será aberto quando a conexão estiver pronta."),
                )
                .into_any_element()
        } else {
            let address = &self.entry_address;
            let error = self
                .notice
                .as_ref()
                .map(|(message, _)| message.as_str())
                .or_else(|| self.store.as_ref().err().map(String::as_str));
            div()
                .w_full()
                .max_w(px(590.))
                .flex()
                .flex_col()
                .gap(spacing.layout_gap())
                .child(
                    div().flex().items_center().gap(spacing.layout_gap())
                        .child(IconName::Plug.render(px(30.)).flex_shrink_0().text_color(p.primary.gpui()))
                        .child(div().min_w_0().flex_1().flex().flex_col().gap(spacing.gap())
                            .child(a.text(TextRole::Title).child("Conecte-se ao seu banco de dados"))
                            .child(a.text(TextRole::Body).text_color(p.muted.gpui())
                                .child("Escolha uma conexão salva ou informe o endereço de um servidor para explorar coleções e executar consultas."))),
                )
                .child(
                    div().flex().flex_col().gap(spacing.gap())
                        .child(a.text(TextRole::Caption).child("String de conexão"))
                        .child(a.field("connection-entry-address", address, "String de conexão"))
                        .child(a.text(TextRole::Caption).text_color(p.muted.gpui())
                            .child("Endereço RedWire, link RedDB ou URL em Base64."))
                        .child(a.button("connection-entry-connect", "Conectar", ButtonStyle::Primary, None)
                            .w_full()
                            .justify_center()
                            .disabled(address.read(cx).value().trim().is_empty())
                            .on_click(cx.listener(|view, _, window, cx| {
                                view.submit_connection_entry(window, cx);
                            }))),
                )
                .children(error.map(|message| {
                    let success = self.notice.as_ref().is_some_and(|(_, success)| *success);
                    a.text(TextRole::Caption)
                        .id("connections-notice")
                        .test_support()
                        .role(if success { Role::Status } else { Role::Alert })
                        .aria_label(message.to_owned())
                        .text_color(if success { p.success.gpui() } else { p.danger.gpui() })
                        .child(message.to_owned())
                }))
                .children((!self.profiles.is_empty()).then(|| {
                    let mut profiles: Vec<_> = self.profiles.iter().collect();
                    profiles.sort_by_key(|profile| std::cmp::Reverse(profile.last_used_ms));
                    div()
                        .flex().flex_col().gap(spacing.gap())
                        .border_t_1().border_color(p.border.gpui()).pt(spacing.layout_gap())
                        .child(a.text(TextRole::Caption).child("Conexões salvas"))
                        .children(profiles.into_iter().map(|profile| {
                            let id = profile.id;
                            a.button(("saved-connection", id as usize), profile.name.clone(), ButtonStyle::Outline, None)
                                .w_full()
                                .justify_start()
                                .on_click(cx.listener(move |view, _, window, cx| {
                                    if let Some(profile) = view.connections.profiles.iter().find(|profile| profile.id == id).cloned()
                                        && view.connections.pending.is_none()
                                    {
                                        view.connections.explorer.select_key(&id.to_string());
                                        view.probe_profile(profile, true, window, cx);
                                    }
                                }))
                        }))
                }))
                .child(a.button("manage-connections", "Gerenciar conexões", ButtonStyle::Outline, None)
                    .on_click(cx.listener(|view, _, window, cx| view.navigate(2, window, cx))))
                .children(self.active.map(|_| {
                    a.button("return-to-workspace", "Voltar ao workspace", ButtonStyle::Outline, None)
                        .on_click(cx.listener(|view, _, window, cx| view.open_query_screen(window, cx)))
                }))
                .into_any_element()
        };
        div()
            .id("connection-entry")
            .test_support()
            .role(Role::Group)
            .aria_label("Abrir conexão")
            .size_full()
            .overflow_y_scroll()
            .p(spacing.section_inset())
            .child(
                div()
                    .min_h_full()
                    .flex()
                    .items_center()
                    .justify_center()
                    .child(content),
            )
            .into_any_element()
    }

    pub(crate) fn connecting(&self) -> bool {
        self.pending.is_some()
    }
}

impl SqlWorkspace {
    pub(crate) fn open_connection_entry(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.show_connections = true;
        self.cluster = None;
        self.administration = None;
        self.connections.managing = false;
        self.connections
            .entry_address
            .read(cx)
            .focus_handle(cx)
            .focus(window, cx);
        cx.notify();
    }

    pub(super) fn submit_connection_entry(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        if !self.show_connections || self.connections.managing || self.connections.connecting() {
            return;
        }
        let address = self.connections.entry_address.read(cx).value();
        if !address.trim().is_empty() {
            self.open_link(address.as_str(), window, cx);
        }
    }
}
