use crate::api::ServerApi;
use gpui_kit::component::Disableable;
use gpui_kit::{
    AnyElement, Context, Div, InteractiveElement, IntoElement, ParentElement, Render,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use serde_json::{Value, json};

#[derive(Deserialize, Serialize)]
struct Identity {
    authenticated: bool,
    username: String,
    role: String,
    note: Option<String>,
}

#[derive(Deserialize)]
struct Tenant {
    id: Option<String>,
    scope: Option<String>,
    name: Option<String>,
    slug: Option<String>,
    role: Option<String>,
    grants: Option<Vec<String>>,
}

#[derive(Deserialize)]
struct User {
    username: String,
    tenant_id: Option<String>,
    role: Option<String>,
    mfa: Option<bool>,
    created_at: Option<u64>,
    last_active: Option<u64>,
}

#[derive(Deserialize)]
struct Policy {
    id: Option<String>,
    name: Option<String>,
    tenant: Option<String>,
    principal: Option<String>,
    resource: Option<String>,
    action: Option<String>,
    effect: Option<String>,
    description: Option<String>,
    statement_count: Option<usize>,
    #[serde(skip)]
    statements: Vec<Statement>,
}

#[derive(Deserialize)]
struct Statement {
    effect: String,
    actions: Vec<String>,
    resources: Vec<String>,
}

#[derive(Clone, PartialEq, Eq, Serialize)]
struct Resource {
    kind: String,
    name: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    tenant: Option<String>,
}

#[derive(Clone, PartialEq, Eq, Serialize)]
struct Check {
    action: String,
    resource: Resource,
}

#[derive(Default, Deserialize)]
struct Decision {
    #[serde(default)]
    allowed: bool,
    reason: Option<String>,
}

struct Capability {
    check: Check,
    decision: Decision,
    policies: Vec<String>,
    effects: Vec<String>,
    principals: Vec<String>,
}

pub(crate) struct Snapshot {
    identity: Result<Identity, String>,
    tenants: Result<Vec<Tenant>, String>,
    users: Result<Vec<User>, String>,
    policy_read: Result<Decision, String>,
    policies: Option<Result<Vec<Policy>, String>>,
    capabilities: Option<Result<Vec<Capability>, String>>,
}

pub(crate) struct View {
    appearance: Appearance,
    api: Option<ServerApi>,
    snapshot: Option<Result<Snapshot, String>>,
}

impl View {
    pub(crate) fn new(appearance: Appearance, api: Option<ServerApi>) -> Self {
        Self {
            appearance,
            api,
            snapshot: None,
        }
    }

    pub(crate) fn refresh(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(api) = self.api.clone() else { return };
        self.snapshot = None;
        cx.notify();
        let request = crate::query::worker().spawn_blocking(move || Snapshot::load(&api));
        cx.spawn_in(window, async move |owner, cx| {
            let snapshot = request.await.map_err(|error| error.to_string());
            let _ = owner.update(cx, |view, cx| {
                view.snapshot = Some(snapshot);
                cx.notify();
            });
        })
        .detach();
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn evidence(&self) -> Option<Value> {
        Some(
            self.snapshot
                .as_ref()?
                .as_ref()
                .expect("security snapshot")
                .evidence(),
        )
    }
}

impl Render for View {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let body = match (&self.api, &self.snapshot) {
            (None, _) => message(
                a,
                "Conecte um perfil com a API HTTP para consultar permissões.",
                false,
            ),
            (_, None) => message(a, "Consultando a sessão e as permissões…", false),
            (_, Some(Ok(snapshot))) => snapshot.render(a).into_any_element(),
            (_, Some(Err(error))) => message(a, error, true),
        };
        div()
            .id("security-overview")
            .test_support()
            .size_full()
            .overflow_y_scroll()
            .flex()
            .flex_col()
            .gap(a.spacing().section_inset())
            .p(a.spacing().section_inset())
            .child(
                div().child(
                    a.button("refresh-security", "Atualizar", ButtonStyle::Outline, None)
                        .disabled(self.api.is_none() || self.snapshot.is_none())
                        .on_click(cx.listener(|view, _, window, cx| view.refresh(window, cx))),
                ),
            )
            .child(body)
    }
}

impl Policy {
    fn label(&self) -> &str {
        self.name
            .as_deref()
            .or(self.id.as_deref())
            .unwrap_or("Política")
    }

    fn load_statements(&mut self, api: &ServerApi) {
        #[derive(Deserialize)]
        struct Detail {
            statements: Vec<Statement>,
        }
        let Some(id) = self.id.as_deref().filter(|id| !matches!(*id, "." | "..")) else {
            return;
        };
        const PATH_SEGMENT: &percent_encoding::AsciiSet = &percent_encoding::CONTROLS
            .add(b'/')
            .add(b'\\')
            .add(b'%')
            .add(b'?')
            .add(b'#')
            .add(b' ');
        let encoded = percent_encoding::utf8_percent_encode(id, PATH_SEGMENT);
        if let Ok(detail) = api.get::<Detail>(&format!("/admin/policies/{encoded}")) {
            self.statements = detail.statements;
        }
    }

    fn rules(&self) -> Vec<(Check, Option<&str>)> {
        let make = |action: &str, value: &str, effect| {
            let value = value.trim();
            let (kind, name) = value
                .split_once(':')
                .or_else(|| value.split_once('/'))
                .unwrap_or(("resource", value));
            (
                Check {
                    action: action.trim().to_owned(),
                    resource: Resource {
                        kind: if kind.is_empty() { "resource" } else { kind }.to_owned(),
                        name: if name.is_empty() { "*" } else { name }.to_owned(),
                        tenant: self.tenant.clone(),
                    },
                },
                effect,
            )
        };
        let mut rules = Vec::new();
        if let (Some(action), Some(resource)) = (&self.action, &self.resource) {
            rules.push(make(action, resource, self.effect.as_deref()));
        }
        for statement in &self.statements {
            for action in &statement.actions {
                for resource in &statement.resources {
                    rules.push(make(action, resource, Some(&statement.effect)));
                }
            }
        }
        rules
    }
}

fn list<T: DeserializeOwned>(api: &ServerApi, key: &str) -> Result<Vec<T>, String> {
    let mut envelope: Value = api.get(&format!("/auth/{key}"))?;
    if envelope["ok"].as_bool() == Some(false) {
        return Err(envelope["error"]
            .as_str()
            .unwrap_or("Consulta de segurança recusada.")
            .to_owned());
    }
    serde_json::from_value(envelope[key].take()).map_err(|error| format!("{key} · {error}"))
}

fn decisions(api: &ServerApi, checks: &[Check]) -> Result<Vec<Decision>, String> {
    #[derive(Deserialize)]
    struct Envelope {
        results: Vec<Decision>,
    }
    let response: Envelope = api.post("/auth/can", &json!({ "checks": checks }))?;
    Ok(response.results)
}

fn capabilities(
    api: &ServerApi,
    initial: Check,
    policies: &[Policy],
) -> Result<Vec<Capability>, String> {
    let policy_rules: Vec<_> = policies
        .iter()
        .map(|policy| (policy, policy.rules()))
        .collect();
    let mut checks = vec![initial];
    for (_, rules) in &policy_rules {
        for (check, _) in rules {
            if !checks.contains(check) {
                checks.push(check.clone());
            }
        }
    }
    // /auth/can accepts at most 64 checks per request.
    let mut results = Vec::with_capacity(checks.len());
    for chunk in checks.chunks(64) {
        let batch = decisions(api, chunk)?;
        if batch.len() != chunk.len() {
            return Err("O RedDB retornou uma matriz de permissões incompleta.".into());
        }
        results.extend(batch);
    }
    let mut results = results.into_iter();
    Ok(checks
        .into_iter()
        .map(|check| {
            let mut related = Capability {
                decision: results.next().unwrap_or_default(),
                check,
                policies: Vec::new(),
                effects: Vec::new(),
                principals: Vec::new(),
            };
            for (policy, rules) in &policy_rules {
                let mut matched = false;
                for (check, effect) in rules {
                    if *check == related.check {
                        matched = true;
                        related.effects.extend(effect.map(str::to_owned));
                    }
                }
                if matched {
                    related.policies.push(policy.label().to_owned());
                    related.principals.extend(policy.principal.iter().cloned());
                }
            }
            related.effects.sort();
            related.effects.dedup();
            related.principals.sort();
            related.principals.dedup();
            related
        })
        .collect())
}

impl Snapshot {
    pub(crate) fn load(api: &ServerApi) -> Self {
        let identity = api.get("/auth/whoami");
        let tenants = list(api, "tenants");
        let users = list(api, "users");
        let check = Check {
            action: "policy:read".into(),
            resource: Resource {
                kind: "policy".into(),
                name: "*".into(),
                tenant: None,
            },
        };
        let policy_read = decisions(api, std::slice::from_ref(&check)).and_then(|results| {
            results
                .into_iter()
                .next()
                .ok_or_else(|| "Decisão de leitura de políticas ausente.".to_owned())
        });
        let policies = policy_read
            .as_ref()
            .ok()
            .filter(|decision| decision.allowed)
            .map(|_| {
                let mut policies: Vec<Policy> = list(api, "policies")?;
                for policy in &mut policies {
                    policy.load_statements(api);
                }
                Ok(policies)
            });
        let capabilities = policies
            .as_ref()
            .map(|policies| capabilities(api, check, policies.as_deref().unwrap_or_default()));
        Self {
            identity,
            tenants,
            users,
            policy_read,
            policies,
            capabilities,
        }
    }

    #[cfg(feature = "visual-check")]
    fn evidence(&self) -> Value {
        let policy_read = self.policy_read.as_ref().ok();
        let capabilities = self
            .capabilities
            .as_ref()
            .and_then(|items| items.as_ref().ok());
        let scoped_decisions: Vec<_> = capabilities
            .into_iter()
            .flatten()
            .filter_map(|item| {
                Some(json!({
                    "tenant": item.check.resource.tenant.as_deref()?,
                    "action": item.check.action,
                    "resource": item.check.resource.name,
                    "policies": item.policies,
                    "allowed": item.decision.allowed,
                }))
            })
            .collect();
        json!({
            "scoped_decisions": scoped_decisions,
            "identity": self.identity.as_ref().ok(),
            "users": self.users.as_ref().ok().map(Vec::len),
            "tenants": self.tenants.as_ref().ok().map(Vec::len),
            "policies": self.policies.as_ref().and_then(|items| items.as_ref().ok()).map(Vec::len),
            "policy_read": policy_read.is_some_and(|decision| decision.allowed),
            "policy_read_reason": policy_read.and_then(|decision| decision.reason.as_deref()),
            "capabilities": self.capabilities.as_ref().and_then(|items| items.as_ref().ok()).map(Vec::len),
        })
    }

    pub(crate) fn render(&self, a: &Appearance) -> Div {
        let identity = match &self.identity {
            Ok(identity) => {
                let outcome = if identity.authenticated {
                    "Autenticada"
                } else {
                    "Sem autenticação"
                };
                div()
                    .flex()
                    .flex_col()
                    .gap(a.spacing().gap())
                    .child(a.text(TextRole::Body).child(format!(
                        "{} · {} · {outcome}",
                        identity.username, identity.role
                    )))
                    .children(
                        identity
                            .note
                            .iter()
                            .map(|note| a.text(TextRole::Caption).child(note.clone())),
                    )
                    .into_any_element()
            }
            Err(error) => message(a, error, true),
        };
        let policies = match (&self.policies, &self.policy_read) {
            (Some(policies), _) => {
                show_list(a, policies, "Nenhuma política disponível.", |policy| {
                    row(
                        a,
                        policy.label(),
                        [
                            policy.effect.clone(),
                            policy.action.clone(),
                            policy.resource.clone(),
                            policy.tenant.clone(),
                            policy.principal.clone(),
                            policy.description.clone(),
                            policy
                                .statement_count
                                .map(|count| format!("{count} regras")),
                        ],
                    )
                })
            }
            (_, Ok(decision)) => message(
                a,
                decision
                    .reason
                    .as_deref()
                    .unwrap_or("Sem permissão para ler políticas."),
                false,
            ),
            (_, Err(error)) => message(a, error, true),
        };
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().section_inset())
            .child(section(a, "Identidade da sessão", identity))
            .child(section(
                a,
                "Tenants",
                show_list(a, &self.tenants, "Nenhum tenant disponível.", |tenant| {
                    row(
                        a,
                        tenant
                            .name
                            .as_deref()
                            .or(tenant.slug.as_deref())
                            .or(tenant.id.as_deref())
                            .unwrap_or(if tenant.scope.as_deref() == Some("platform") {
                                "Plataforma"
                            } else {
                                "Tenant"
                            }),
                        [
                            tenant.slug.clone(),
                            tenant.role.clone(),
                            tenant.grants.as_ref().map(|grants| grants.join(", ")),
                        ],
                    )
                }),
            ))
            .child(section(
                a,
                "Usuários",
                show_list(a, &self.users, "Nenhum usuário disponível.", |user| {
                    row(
                        a,
                        &user.username,
                        [
                            user.role.clone(),
                            user.tenant_id.clone(),
                            user.mfa.map(|enabled| {
                                if enabled { "MFA ativo" } else { "MFA inativo" }.to_owned()
                            }),
                            user.created_at.map(|time| format!("Criação · {time}")),
                            user.last_active
                                .map(|time| format!("Última atividade · {time}")),
                        ],
                    )
                }),
            ))
            .child(section(a, "Políticas", policies))
            .children(self.capabilities.iter().map(|items| {
                section(
                    a,
                    "Permissões efetivas",
                    show_list(a, items, "Nenhuma decisão disponível.", |item| {
                        let resource = &item.check.resource;
                        let name = format!(
                            "{} · {}:{}",
                            item.check.action, resource.kind, resource.name
                        );
                        row(
                            a,
                            &name,
                            [
                                Some(
                                    if item.decision.allowed {
                                        "Permitido"
                                    } else {
                                        "Negado"
                                    }
                                    .to_owned(),
                                ),
                                resource.tenant.clone(),
                                item.decision.reason.clone(),
                                Some(item.policies.join(", ")),
                                Some(item.effects.join(", ")),
                                Some(item.principals.join(", ")),
                            ],
                        )
                    }),
                )
            }))
    }
}

fn section(a: &Appearance, title: &str, body: AnyElement) -> Div {
    a.panel()
        .p(a.spacing().section_inset())
        .gap(a.spacing().gap())
        .child(a.text(TextRole::Heading).child(title.to_owned()))
        .child(body)
}

fn show_list<T>(
    a: &Appearance,
    items: &Result<Vec<T>, String>,
    empty: &str,
    render: impl Fn(&T) -> Div,
) -> AnyElement {
    match items {
        Ok(items) if items.is_empty() => message(a, empty, false),
        Ok(items) => div()
            .flex()
            .flex_col()
            .gap(a.spacing().gap())
            .children(items.iter().map(render))
            .into_any_element(),
        Err(error) => message(a, error, true),
    }
}

fn message(a: &Appearance, text: &str, error: bool) -> AnyElement {
    a.text(TextRole::Body)
        .text_color(
            if error {
                a.palette().danger
            } else {
                a.palette().muted
            }
            .gpui(),
        )
        .child(text.to_owned())
        .into_any_element()
}

fn row<const N: usize>(a: &Appearance, label: &str, details: [Option<String>; N]) -> Div {
    div()
        .flex()
        .flex_wrap()
        .gap(a.spacing().gap())
        .child(a.text(TextRole::Code).child(label.to_owned()))
        .children(
            details
                .into_iter()
                .flatten()
                .filter(|value| !value.is_empty())
                .map(|value| a.text(TextRole::Caption).child(value)),
        )
}
