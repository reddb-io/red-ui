#[cfg(feature = "visual-check")]
pub(crate) mod capture;
mod diagram;

use crate::SqlWorkspace;
use crate::api::ServerApi;
pub(crate) use diagram::Viewport;
use gpui_kit::{AnyElement, Context, Div, IntoElement, ParentElement, Styled, div, px};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde::{Deserialize, Serialize};
use serde_json::Value;

pub(crate) enum Page {
    MissingEndpoint,
    Loading,
    Ready(Fleet),
}

#[derive(Deserialize, Serialize)]
pub(crate) struct Snapshot {
    version: String,
    phase: String,
    uptime_secs: f64,
    connections: Connections,
    replication: Replication,
    #[serde(default)]
    pub(crate) snapshot_at_unix_ms: u64,
    #[serde(default)]
    system: Value,
    #[serde(default)]
    deployment: Value,
    #[serde(default)]
    storage: Value,
    #[serde(default)]
    wal: Value,
    #[serde(default)]
    load: Value,
    #[serde(default)]
    latency: Value,
    #[serde(default)]
    transports: Value,
}

#[derive(Deserialize, Serialize)]
struct Connections {
    active: u64,
    idle: u64,
}

#[derive(Deserialize, Serialize)]
struct Replication {
    role: String,
    replica_count: u64,
    #[serde(default)]
    primary_addr: Option<String>,
    #[serde(default)]
    last_seen_primary_lsn: Option<u64>,
    #[serde(default)]
    last_applied_lsn: Option<u64>,
    #[serde(default)]
    replicas: Vec<serde_json::Value>,
}

pub(crate) struct ProfileEndpoint {
    pub id: u64,
    pub name: String,
    pub address: String,
    pub api: ServerApi,
}

pub(crate) struct ProfileSnapshot {
    pub id: u64,
    pub name: String,
    address: String,
    result: Result<Snapshot, String>,
}

pub(crate) struct Fleet {
    pub profiles: Vec<ProfileSnapshot>,
}

pub(super) struct Edge {
    pub primary: u64,
    pub replica: u64,
    pub lag: Option<u64>,
}

fn probe(api: ServerApi) -> Result<Snapshot, String> {
    let mut snapshot: Snapshot = api.get("/cluster/status")?;
    if snapshot.replication.role == "replica"
        && let Ok(info) = api.get::<Value>("/replication/status")
    {
        let replication = &mut snapshot.replication;
        replication.primary_addr = replication
            .primary_addr
            .take()
            .or_else(|| info["primary_addr"].as_str().map(str::to_owned));
        replication.last_seen_primary_lsn = replication
            .last_seen_primary_lsn
            .or(info["last_seen_primary_lsn"].as_u64());
        replication.last_applied_lsn = replication
            .last_applied_lsn
            .or(info["last_applied_lsn"].as_u64());
    }
    Ok(snapshot)
}

pub(crate) async fn load(profiles: Vec<ProfileEndpoint>) -> Fleet {
    let mut tasks = tokio::task::JoinSet::new();
    let limit = std::sync::Arc::new(tokio::sync::Semaphore::new(8));
    for (index, profile) in profiles.into_iter().enumerate() {
        let limit = limit.clone();
        tasks.spawn(async move {
            let permit = limit.acquire().await.expect("cluster probe semaphore");
            let result = tokio::task::spawn_blocking(move || probe(profile.api))
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            drop(permit);
            (
                index,
                ProfileSnapshot {
                    id: profile.id,
                    name: profile.name,
                    address: profile.address,
                    result,
                },
            )
        });
    }
    let mut snapshots = tasks.join_all().await;
    snapshots.sort_by_key(|(index, _)| *index);
    Fleet {
        profiles: snapshots
            .into_iter()
            .map(|(_, snapshot)| snapshot)
            .collect(),
    }
}

impl Fleet {
    pub(crate) fn profile_choices(&self) -> impl Iterator<Item = (u64, &str, &str)> {
        self.profiles.iter().map(|profile| {
            let status = profile.result.as_ref().map_or("Indisponível", |snapshot| {
                role_name(&snapshot.replication.role)
            });
            (profile.id, profile.name.as_str(), status)
        })
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn snapshot(&self, id: u64) -> Option<&Snapshot> {
        self.profiles
            .iter()
            .find(|profile| profile.id == id)?
            .result
            .as_ref()
            .ok()
    }

    pub(crate) fn selection(&self, requested: Option<u64>) -> Option<u64> {
        requested
            .filter(|id| self.profiles.iter().any(|profile| profile.id == *id))
            .or_else(|| {
                self.profiles
                    .iter()
                    .find(|profile| profile.result.is_ok())
                    .map(|profile| profile.id)
            })
            .or_else(|| self.profiles.first().map(|profile| profile.id))
    }

    fn reachable(&self) -> impl Iterator<Item = (&ProfileSnapshot, &Snapshot)> {
        self.profiles
            .iter()
            .filter_map(|profile| Some((profile, profile.result.as_ref().ok()?)))
    }

    fn edges(&self) -> Vec<Edge> {
        self.reachable()
            .filter_map(|(replica, snapshot)| {
                let replication = &snapshot.replication;
                if replication.role != "replica" {
                    return None;
                }
                let address =
                    normalized_grpc(replication.primary_addr.as_deref()?, &replica.address)?;
                let (primary, _) = self.reachable().find(|(candidate, snapshot)| {
                    snapshot.replication.role == "primary"
                        && snapshot.transports["active"]
                            .as_array()
                            .into_iter()
                            .flatten()
                            .any(|transport| {
                                transport["transport"] == "grpc"
                                    && transport["bind_addr"]
                                        .as_str()
                                        .and_then(|bind| normalized_grpc(bind, &candidate.address))
                                        .as_ref()
                                        == Some(&address)
                            })
                })?;
                let lag = replication
                    .last_seen_primary_lsn
                    .zip(replication.last_applied_lsn)
                    .map(|(primary, replica)| primary.saturating_sub(replica));
                Some(Edge {
                    primary: primary.id,
                    replica: replica.id,
                    lag,
                })
            })
            .collect()
    }

    fn render(
        &self,
        a: &Appearance,
        selected: Option<u64>,
        replica: Option<&str>,
        viewport: &Viewport,
        picker: Div,
        cx: &Context<SqlWorkspace>,
    ) -> Div {
        let selected = self.selection(selected);
        let reachable = self.reachable().count();
        let edges = self.edges();
        let name = |id| {
            self.profiles
                .iter()
                .find(|profile| profile.id == id)
                .map_or("", |profile| profile.name.as_str())
        };
        let relationships =
            div()
                .flex()
                .flex_wrap()
                .gap(a.spacing().gap())
                .children(edges.iter().map(|edge| {
                    let lag = match edge.lag {
                        Some(0) => "Em sincronia".to_owned(),
                        Some(lag) => format!("{lag} registros de atraso"),
                        None => "Atraso indisponível".to_owned(),
                    };
                    a.text(TextRole::Caption).child(format!(
                        "{} → {} · {lag}",
                        name(edge.primary),
                        name(edge.replica)
                    ))
                }));
        let selected = self
            .profiles
            .iter()
            .find(|profile| Some(profile.id) == selected);
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().layout_gap())
            .child(a.text(TextRole::Heading).child("Topologia"))
            .child(a.text(TextRole::Caption).child(format!(
                "{reachable} de {} perfis acessíveis",
                self.profiles.len()
            )))
            .child(picker)
            .child(diagram::render(
                a,
                self,
                selected.map(|profile| profile.id),
                viewport,
                cx,
            ))
            .child(relationships)
            .children(selected.map(|profile| {
                div()
                    .flex()
                    .flex_col()
                    .gap(a.spacing().gap())
                    .child(a.text(TextRole::Heading).child(profile.name.clone()))
                    .child(a.text(TextRole::Caption).child(profile.address.clone()))
                    .child(match &profile.result {
                        Ok(snapshot) => snapshot.render(a, replica, cx).into_any_element(),
                        Err(error) => a
                            .text(TextRole::Body)
                            .text_color(a.palette().danger.gpui())
                            .child(error.clone())
                            .into_any_element(),
                    })
            }))
    }
}

fn normalized_grpc(address: &str, http_origin: &str) -> Option<(String, u16)> {
    let address = address
        .strip_prefix("https://")
        .or_else(|| address.strip_prefix("http://"))
        .unwrap_or(address);
    let (host, port) = address.rsplit_once(':')?;
    let host = host.trim_matches(['[', ']']);
    let origin = url::Url::parse(http_origin).ok()?;
    let host = if host == "0.0.0.0" || host == "::" {
        origin.host_str()?.trim_matches(['[', ']'])
    } else {
        host
    };
    let host = if host.eq_ignore_ascii_case("localhost") {
        "127.0.0.1"
    } else {
        host
    };
    Some((host.to_ascii_lowercase(), port.parse().ok()?))
}

fn role_name(role: &str) -> &str {
    match role {
        "primary" => "Primário",
        "replica" => "Réplica",
        "standalone" => "Standalone",
        role => role,
    }
}

impl Page {
    pub(crate) fn render(
        &self,
        a: &Appearance,
        selected: Option<u64>,
        replica: Option<&str>,
        viewport: &Viewport,
        picker: Div,
        cx: &Context<SqlWorkspace>,
    ) -> AnyElement {
        match self {
            Self::MissingEndpoint => a
                .text(TextRole::Body)
                .child("Configure a API HTTP de um perfil em Conexões.")
                .into_any_element(),
            Self::Loading => a
                .text(TextRole::Body)
                .child("Consultando os perfis do cluster…")
                .into_any_element(),
            Self::Ready(fleet) => fleet
                .render(a, selected, replica, viewport, picker, cx)
                .into_any_element(),
        }
    }
}

impl Snapshot {
    fn render(&self, a: &Appearance, selected: Option<&str>, cx: &Context<SqlWorkspace>) -> Div {
        let metrics = [
            ("Versão", self.version.clone()),
            ("Estado", self.phase.clone()),
            ("Papel do nó", self.replication.role.clone()),
            ("Tempo ativo", format!("{:.0} s", self.uptime_secs)),
            ("Conexões ativas", self.connections.active.to_string()),
            ("Conexões ociosas", self.connections.idle.to_string()),
            ("Réplicas", self.replication.replica_count.to_string()),
        ];
        let node = self
            .replication
            .replicas
            .iter()
            .enumerate()
            .find(|(index, replica)| {
                selected.is_some_and(|selected| replica_label(replica, *index) == selected)
            });
        let topology = div()
            .flex()
            .flex_wrap()
            .items_center()
            .gap(a.spacing().gap())
            .child(
                a.button(
                    "cluster-primary-node",
                    self.system["hostname"]
                        .as_str()
                        .unwrap_or("Nó conectado")
                        .to_owned(),
                    ButtonStyle::Segment {
                        selected: node.is_none(),
                    },
                    None,
                )
                .on_click(cx.listener(|view, _, _, cx| {
                    view.cluster_node = None;
                    cx.notify();
                })),
            )
            .children(
                self.replication
                    .replicas
                    .iter()
                    .enumerate()
                    .map(|(index, replica)| {
                        let label = replica_label(replica, index);
                        a.button(
                            ("cluster-replica", index),
                            label.clone(),
                            ButtonStyle::Segment {
                                selected: selected == Some(label.as_str()),
                            },
                            None,
                        )
                        .on_click(cx.listener(move |view, _, _, cx| {
                            view.cluster_node = Some(label.clone());
                            cx.notify();
                        }))
                    }),
            );
        let detail = if let Some((index, replica)) = node {
            details(a, &replica_label(replica, index), replica)
        } else {
            div()
                .flex()
                .flex_wrap()
                .items_start()
                .gap(a.spacing().gap())
                .children(
                    [
                        ("Implantação", &self.deployment),
                        ("Sistema", &self.system),
                        ("Armazenamento", &self.storage),
                        ("WAL", &self.wal),
                        ("Carga", &self.load),
                        ("Latência", &self.latency),
                        ("Transportes", &self.transports),
                    ]
                    .into_iter()
                    .filter(|(_, value)| !value.is_null())
                    .map(|(label, value)| details(a, label, value)),
                )
        };
        div()
            .flex()
            .flex_col()
            .gap(a.spacing().section_inset())
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .gap(a.spacing().gap())
                    .children(metrics.map(|(label, value)| {
                        a.panel()
                            .min_w(px(124.))
                            .p(a.spacing().section_inset())
                            .child(a.text(TextRole::Caption).child(label))
                            .child(a.text(TextRole::Heading).child(value))
                    })),
            )
            .children((self.replication.replica_count > 0).then(|| {
                a.text(TextRole::Caption)
                    .child("Réplicas anunciadas pelo servidor")
            }))
            .child(topology)
            .child(detail)
    }
}

fn replica_label(replica: &Value, index: usize) -> String {
    ["node_id", "id", "address", "name"]
        .into_iter()
        .find_map(|field| replica[field].as_str().map(str::to_owned))
        .unwrap_or_else(|| format!("Réplica {}", index + 1))
}

fn details(a: &Appearance, title: &str, data: &Value) -> Div {
    a.panel()
        .p(a.spacing().section_inset())
        .min_w(px(180.))
        .child(a.text(TextRole::Heading).child(title.to_owned()))
        .children(
            data.as_object()
                .into_iter()
                .flatten()
                .filter(|(_, value)| !value.is_null())
                .map(|(name, value)| {
                    let display = if value["available"].as_bool() == Some(false) {
                        "Indisponível".to_owned()
                    } else if let Some(text) = value.as_str() {
                        text.to_owned()
                    } else {
                        value.to_string()
                    };
                    div()
                        .flex()
                        .gap(a.spacing().gap())
                        .child(a.text(TextRole::Caption).child(name.replace('_', " ")))
                        .child(a.text(TextRole::Code).child(display))
                }),
        )
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{ProfileStore, ui_test::open_test_workspace_with_store};
    use gpui_kit::test::TestWindowExt as _;
    use std::time::Duration;

    #[test]
    fn profile_picker_keeps_keyboard_selection_when_profiles_are_reordered() {
        let fleet = |profiles: [(u64, &str); 2]| Fleet {
            profiles: profiles
                .into_iter()
                .map(|(id, name)| ProfileSnapshot {
                    id,
                    name: name.to_owned(),
                    address: "http://127.0.0.1:5050".to_owned(),
                    result: Err("Indisponível".to_owned()),
                })
                .collect(),
        };
        let (mut app, handle, view) = open_test_workspace_with_store(Ok(ProfileStore::memory()));
        app.update_window(handle, |_, window, cx| {
            view.update(cx, |workspace, cx| {
                workspace.show_connections = false;
                workspace.apply_cluster_fleet(
                    fleet([(7, "Produção"), (11, "Homologação")]),
                    window,
                    cx,
                );
            });
            window.render_frame(cx);
            window.within("cluster-profile").click("input", cx);
            window.input("Homolog", cx);
        })
        .unwrap();
        app.advance_clock(Duration::from_secs(1));
        app.run_until_parked();
        app.update_window(handle, |_, window, cx| {
            window.render_frame(cx);
            let menu = window.within("cluster-profile");
            assert!(menu.try_find("11").is_some());
            assert!(menu.try_find("7").is_none());
            window.press("down", cx);
            window.press("enter", cx);
        })
        .unwrap();
        app.run_until_parked();
        app.update_window(handle, |_, window, cx| {
            assert_eq!(view.read(cx).cluster_profile, Some(11));
            view.update(cx, |workspace, cx| {
                workspace.apply_cluster_fleet(
                    fleet([(11, "Homologação SP"), (7, "Produção")]),
                    window,
                    cx,
                );
            });
            let workspace = view.read(cx);
            assert_eq!(workspace.cluster_profile, Some(11));
            assert_eq!(
                workspace
                    .cluster_profile_picker
                    .selection()
                    .value(cx)
                    .map(|id| id.as_str()),
                Some("11"),
            );
        })
        .unwrap();
    }
}
