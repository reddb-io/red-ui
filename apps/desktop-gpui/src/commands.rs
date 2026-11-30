use crate::SqlWorkspace;
use gpui_kit::component::{
    WindowExt,
    input::{InputEvent, InputState},
};
use gpui_kit::{
    AppContext, Context, Entity, Focusable, InteractiveElement, IntoElement, ParentElement, Render,
    StatefulInteractiveElement, Styled, Subscription, TestSupportExt, WeakEntity, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, Scheme, TextRole};

#[derive(Clone, Copy)]
enum Action {
    Destination(usize),
    NewQuery,
    ChangeTheme,
    Requests,
    Changes,
}

const COMMANDS: [(&str, &str, Action); 12] = [
    ("Nova consulta", "SQL criar aba", Action::NewQuery),
    ("Consulta", "SQL editor", Action::Destination(0)),
    ("Resultados", "tabela filtros", Action::Destination(1)),
    ("Conexões", "perfis servidores", Action::Destination(2)),
    ("Cluster", "topologia réplicas", Action::Destination(3)),
    (
        "Segurança",
        "usuários políticas tenants",
        Action::Destination(4),
    ),
    ("Analytics", "métricas séries", Action::Destination(5)),
    ("Ask", "perguntar resposta", Action::Destination(6)),
    (
        "Configurações",
        "config cofre preferências",
        Action::Destination(7),
    ),
    (
        "Alternar tema",
        "claro escuro aparência",
        Action::ChangeTheme,
    ),
    (
        "Inspecionar requisições",
        "developer requests rede console",
        Action::Requests,
    ),
    (
        "Alterações ao vivo",
        "CDC mudanças eventos",
        Action::Changes,
    ),
];

pub(crate) struct Palette {
    owner: WeakEntity<SqlWorkspace>,
    appearance: Appearance,
    input: Entity<InputState>,
    _input_observer: Subscription,
}

impl Palette {
    pub(crate) fn open(
        owner: WeakEntity<SqlWorkspace>,
        appearance: Appearance,
        window: &mut Window,
        cx: &mut Context<SqlWorkspace>,
    ) {
        if window.has_active_dialog(cx) {
            return;
        }
        let palette = cx.new(|cx| {
            let input =
                cx.new(|cx| InputState::new(window, cx).placeholder("Buscar comando ou destino…"));
            let input_observer = cx.subscribe_in(
                &input,
                window,
                |view: &mut Self, _, event: &InputEvent, window, cx| match event {
                    InputEvent::Change => cx.notify(),
                    InputEvent::PressEnter { .. } => {
                        let query = view.input.read(cx).value().to_lowercase();
                        if let Some((_, _, action)) = COMMANDS
                            .into_iter()
                            .find(|(label, aliases, _)| matches(&query, label, aliases))
                        {
                            view.run(action, window, cx);
                        }
                    }
                    _ => {}
                },
            );
            Self {
                owner,
                appearance: appearance.clone(),
                input,
                _input_observer: input_observer,
            }
        });
        let focus = palette.read(cx).input.read(cx).focus_handle(cx);
        appearance.open_dialog(window, cx, "Comandos", move |_| palette.clone());
        focus.focus(window, cx);
    }

    fn run(&self, command: Action, window: &mut Window, cx: &mut Context<Self>) {
        window.close_dialog(cx);
        let owner = self.owner.clone();
        window.defer(cx, move |window, cx| {
            Self::dispatch(owner, command, window, cx)
        });
    }

    fn dispatch(
        owner: WeakEntity<SqlWorkspace>,
        command: Action,
        window: &mut Window,
        cx: &mut gpui_kit::App,
    ) {
        let _ = owner.update(cx, |workspace, cx| match command {
            Action::Destination(id) => workspace.navigate(id, window, cx),
            Action::NewQuery => {
                workspace.open_query_screen(window, cx);
                workspace.new_document(window, cx);
            }
            Action::ChangeTheme => {
                let next = if workspace.appearance.scheme() == Scheme::Light {
                    Scheme::Dark
                } else {
                    Scheme::Light
                };
                workspace.appearance.set_scheme(next, cx);
                workspace.schedule_persistence(cx);
                cx.notify();
            }
            Action::Requests => {
                crate::requests::Inspector::open(workspace.appearance.clone(), window, cx)
            }
            Action::Changes => crate::changes::View::open(workspace, None, window, cx),
        });
    }
}

impl Render for Palette {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let query = self.input.read(cx).value().to_lowercase();
        let mut opts = div()
            .id("command-options")
            .overflow_y_scroll()
            .max_h(px(300.))
            .flex()
            .flex_col()
            .gap(a.spacing().gap());
        let mut count = 0;
        for (index, (label, aliases, action)) in COMMANDS.into_iter().enumerate() {
            if !matches(&query, label, aliases) {
                continue;
            }
            count += 1;
            opts = opts.child(
                a.button(("command-action", index), label, ButtonStyle::Outline, None)
                    .on_click(cx.listener(move |view, _, window, cx| view.run(action, window, cx))),
            );
        }
        if count == 0 {
            opts = opts.child(a.text(TextRole::Body).child("Nenhum comando encontrado."));
        }
        div()
            .id("command-palette")
            .test_support()
            .w_full()
            .flex()
            .flex_col()
            .gap(a.spacing().section_inset())
            .child(a.field("command-search", &self.input, "Buscar comandos"))
            .child(opts)
    }
}

fn matches(query: &str, label: &str, aliases: &str) -> bool {
    let search = format!("{} {}", label.to_lowercase(), aliases.to_lowercase());
    query.split_whitespace().all(|word| search.contains(word))
}
