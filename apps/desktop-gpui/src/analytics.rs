use crate::api::ServerApi;
use crate::charts::{self, Dataset, Interaction, Mark};
use gpui_kit::component::Disableable;
use gpui_kit::{
    AnyElement, Context, InteractiveElement, IntoElement, ParentElement, Render,
    StatefulInteractiveElement, Styled, TestSupportExt, Window, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};
use serde::Deserialize;
#[cfg(feature = "visual-check")]
use serde_json::Value;
use serde_json::json;
use std::collections::{BTreeMap, BTreeSet};
use std::time::{SystemTime, UNIX_EPOCH};

const CATALOG_SQL: &str =
    "SELECT path, kind, role, unit, supports_prometheus_query, created_at_ms FROM red.metrics";
const WINDOWS: [(&str, i64); 3] = [("15 min", 900), ("1 h", 3600), ("6 h", 21600)];

#[derive(Clone, Deserialize)]
struct Metric {
    path: String,
    kind: String,
    role: String,
    unit: Option<String>,
    supports_prometheus_query: Option<bool>,
}

#[derive(Deserialize)]
struct CatalogEnvelope {
    ok: bool,
    error: Option<String>,
    result: Option<CatalogResult>,
}

#[derive(Deserialize)]
struct CatalogResult {
    records: Vec<MetricRow>,
}

#[derive(Deserialize)]
struct MetricRow {
    values: Metric,
}

#[derive(Deserialize)]
struct PromEnvelope {
    status: String,
    error: Option<String>,
    data: Option<PromMatrix>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PromMatrix {
    result_type: String,
    result: Vec<PromSeries>,
}

#[derive(Deserialize)]
struct PromSeries {
    metric: BTreeMap<String, String>,
    values: Vec<(f64, String)>,
}

#[derive(Clone)]
struct Series {
    label: String,
    points: Vec<(f64, f64)>,
}

fn load_catalog(api: &ServerApi) -> Result<Vec<Metric>, String> {
    let catalog: CatalogEnvelope = api.post("/query", &json!({"query": CATALOG_SQL}))?;
    if !catalog.ok {
        return Err(catalog
            .error
            .unwrap_or_else(|| "Catálogo de métricas indisponível.".to_owned()));
    }
    Ok(catalog
        .result
        .ok_or_else(|| "O RedDB não retornou o catálogo de métricas.".to_owned())?
        .records
        .into_iter()
        .map(|row| row.values)
        .collect())
}

impl Metric {
    fn plan(&self) -> Vec<(String, String)> {
        let name = self.path.replace('.', "_");
        match self.kind.as_str() {
            "counter" => vec![(name.clone(), format!("rate({name}[5m])"))],
            "histogram" => [("p50", 0.5), ("p95", 0.95), ("p99", 0.99)]
                .into_iter()
                .map(|(label, fraction)| {
                    (
                        label.to_owned(),
                        format!(
                            "histogram_quantile({fraction}, sum by (le) (rate({name}_bucket[5m])))"
                        ),
                    )
                })
                .collect(),
            _ => vec![(name.clone(), name)],
        }
    }

    fn load_series(&self, api: &ServerApi, seconds: i64) -> Result<Vec<Series>, String> {
        if self.supports_prometheus_query == Some(false) {
            return Err("O RedDB não oferece consulta Prometheus para esta métrica.".into());
        }
        let end = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|error| error.to_string())?
            .as_secs() as i64;
        let mut output = Vec::new();
        for (label, expression) in self.plan() {
            let response: PromEnvelope = api.get_with_query(
                "/api/v1/query_range",
                &[
                    ("query", &expression),
                    ("start", &(end - seconds).to_string()),
                    ("end", &end.to_string()),
                    ("step", &(seconds / 120).max(5).to_string()),
                ],
            )?;
            let data = response
                .data
                .filter(|data| response.status == "success" && data.result_type == "matrix")
                .ok_or_else(|| {
                    response
                        .error
                        .unwrap_or_else(|| "Resposta Prometheus inválida.".to_owned())
                })?;
            for entry in data.result {
                let dimensions = entry
                    .metric
                    .into_iter()
                    .filter(|(key, _)| key != "__name__")
                    .map(|(key, value)| format!("{key}={value}"))
                    .collect::<Vec<_>>()
                    .join(", ");
                let points: Vec<_> = entry
                    .values
                    .into_iter()
                    .filter_map(|(time, value)| {
                        let value = value.parse::<f64>().ok()?;
                        (time.is_finite() && value.is_finite()).then_some((time, value))
                    })
                    .collect();
                if !points.is_empty() {
                    let label = if dimensions.is_empty() {
                        label.clone()
                    } else {
                        format!("{label} · {dimensions}")
                    };
                    output.push(Series { label, points });
                }
            }
        }
        Ok(output)
    }
}

pub(crate) struct View {
    appearance: Appearance,
    api: Option<ServerApi>,
    catalog: Option<Result<Vec<Metric>, String>>,
    selected: Option<usize>,
    range: usize,
    series: Option<Result<Vec<Series>, String>>,
    request: u64,
    chart_interaction: Interaction,
    hidden: BTreeSet<usize>,
    gauge_history: bool,
}

impl View {
    pub(crate) fn new(appearance: Appearance, api: Option<ServerApi>) -> Self {
        Self {
            appearance,
            api,
            catalog: None,
            selected: None,
            range: 1,
            series: None,
            request: 0,
            chart_interaction: Interaction::default(),
            hidden: BTreeSet::new(),
            gauge_history: false,
        }
    }

    pub(crate) fn refresh(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(api) = self.api.clone() else { return };
        self.catalog = None;
        self.selected = None;
        self.series = None;
        self.request += 1;
        let generation = self.request;
        cx.notify();
        let request = crate::query::worker().spawn_blocking(move || load_catalog(&api));
        cx.spawn_in(window, async move |owner, cx| {
            let catalog = request
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = owner.update(cx, |view, cx| {
                if view.request == generation {
                    view.catalog = Some(catalog);
                    cx.notify();
                }
            });
        })
        .detach();
    }

    fn select(&mut self, index: usize, window: &mut Window, cx: &mut Context<Self>) {
        let Some(metric) = self
            .catalog
            .as_ref()
            .and_then(|result| result.as_ref().ok())
            .and_then(|items| items.get(index))
            .cloned()
        else {
            return;
        };
        let Some(api) = self.api.clone() else { return };
        self.selected = Some(index);
        self.series = None;
        self.chart_interaction = Interaction::default();
        self.hidden.clear();
        self.gauge_history = false;
        self.request += 1;
        let generation = self.request;
        let seconds = WINDOWS[self.range].1;
        cx.notify();
        let request =
            crate::query::worker().spawn_blocking(move || metric.load_series(&api, seconds));
        cx.spawn_in(window, async move |owner, cx| {
            let series = request
                .await
                .map_err(|error| error.to_string())
                .and_then(|result| result);
            let _ = owner.update(cx, |view, cx| {
                if view.request == generation {
                    view.series = Some(series);
                    cx.notify();
                }
            });
        })
        .detach();
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn metric_index(&self, name: &str) -> Option<usize> {
        self.catalog
            .as_ref()?
            .as_ref()
            .ok()?
            .iter()
            .position(|metric| metric.path == name)
    }

    #[cfg(feature = "visual-check")]
    pub(crate) fn chart_evidence(&self) -> Value {
        let series = self.series.as_ref().and_then(|result| result.as_ref().ok());
        json!({
            "labels": series.map(|lines| lines.iter().map(|line| line.label.as_str()).collect::<Vec<_>>()),
            "hidden": self.hidden.len(),
            "history": self.gauge_history,
            "hover": self.chart_interaction.hover.is_some(),
            "selected": self.chart_interaction.selected.is_some(),
            "range": self.chart_interaction.range.is_some(),
            "window_seconds": WINDOWS[self.range].1,
        })
    }
    #[cfg(feature = "visual-check")]
    pub(crate) fn evidence(&self) -> Option<Value> {
        let metrics = self.catalog.as_ref()?.as_ref().ok()?;
        Some(json!({
            "metrics": metrics.len(),
            "selected": self.selected.map(|index| metrics[index].path.clone()),
            "series": self.series.as_ref().and_then(|result| result.as_ref().ok()).map(Vec::len),
            "samples": self.series.as_ref().and_then(|result| result.as_ref().ok()).map(|items| items.iter().map(|series| series.points.len()).sum::<usize>()),
            "error": self.series.as_ref().and_then(|result| result.as_ref().err()),
        }))
    }

    fn chart(&self, metric: &Metric, series: &[Series], cx: &mut Context<Self>) -> AnyElement {
        let a = &self.appearance;
        let spacing = a.spacing();
        if series.is_empty() {
            return a
                .text(TextRole::Body)
                .child("Sem amostras no intervalo selecionado.")
                .into_any_element();
        }
        let gauge = metric.kind == "ratio";
        let latest = spacing.gap();
        let stats = div()
            .flex()
            .flex_wrap()
            .gap(latest)
            .children(series.iter().enumerate().map(|(index, line)| {
                let (time, value) = *line.points.last().unwrap();
                let ratio = (0. ..=1.).contains(&value);
                a.panel()
                    .id(("metric-gauge-value", index))
                    .test_support()
                    .min_w(px(140.))
                    .p(spacing.gap())
                    .child(a.text(TextRole::Caption).child(line.label.clone()))
                    .child(a.text(TextRole::Title).child(if ratio {
                        format!("{:.1}%", value * 100.)
                    } else {
                        metric.unit.as_ref().map_or_else(
                            || format!("{value:.3}"),
                            |unit| format!("{value:.3} {unit}"),
                        )
                    }))
                    .children(ratio.then(|| {
                        div()
                            .w_full()
                            .h(px(6.))
                            .bg(a.palette().border.gpui())
                            .child(
                                div()
                                    .h_full()
                                    .w(gpui_kit::relative(value as f32))
                                    .bg(charts::color(a, index)),
                            )
                    }))
                    .child(a.text(TextRole::Caption).child(sample_time(time)))
            }));
        let gauge_switch = gauge.then(|| {
            a.button(
                "metric-gauge-history",
                if self.gauge_history {
                    "Ocultar histórico"
                } else {
                    "Mostrar histórico"
                },
                ButtonStyle::Outline,
                None,
            )
            .on_click(cx.listener(|view, _, _, cx| {
                view.gauge_history = !view.gauge_history;
                cx.notify();
            }))
        });
        if gauge && !self.gauge_history {
            return div()
                .flex()
                .flex_col()
                .gap(spacing.gap())
                .child(stats)
                .children(gauge_switch)
                .into_any_element();
        }
        let mut times = Vec::new();
        let visible: Vec<_> = series
            .iter()
            .enumerate()
            .filter(|(index, _)| !self.hidden.contains(index))
            .map(|(index, line)| {
                times.extend(line.points.iter().map(|&(time, _)| time));
                Dataset {
                    points: line.points.clone(),
                    color: charts::color(a, index),
                }
            })
            .collect();
        times.sort_by(f64::total_cmp);
        times.dedup();
        let focus = self
            .chart_interaction
            .hover
            .or(self.chart_interaction.selected)
            .and_then(|cursor| charts::nearest(&times, cursor))
            .or_else(|| times.last().copied());
        let mut interaction = self.chart_interaction;
        interaction.hover = self.chart_interaction.hover.and(focus);
        let plot = charts::plot(
            a,
            "metric-chart",
            visible,
            if metric.kind == "gauge" {
                Mark::Area
            } else {
                Mark::Line
            },
            charts::TimeUnit::Seconds,
            interaction,
            |view: &mut Self, event, cx| {
                view.chart_interaction.update(event);
                cx.notify();
            },
            cx,
        );
        let legend =
            div()
                .flex()
                .flex_wrap()
                .gap(spacing.gap())
                .children(series.iter().enumerate().map(|(index, series)| {
                    let shown = !self.hidden.contains(&index);
                    a.button(
                        ("metric-legend", index),
                        series.label.clone(),
                        ButtonStyle::Segment { selected: shown },
                        None,
                    )
                    .on_click(cx.listener(move |view, _, _, cx| {
                        if !view.hidden.remove(&index) {
                            view.hidden.insert(index);
                        }
                        view.chart_interaction = Interaction::default();
                        cx.notify();
                    }))
                }));
        let readings =
            div()
                .flex()
                .flex_wrap()
                .gap(spacing.gap())
                .children(focus.into_iter().flat_map(|focus| {
                    series
                        .iter()
                        .enumerate()
                        .filter(|(i, _)| !self.hidden.contains(i))
                        .filter_map(move |(index, line)| {
                            let sample = line.points.iter().min_by(|a, b| {
                                (a.0 - focus).abs().total_cmp(&(b.0 - focus).abs())
                            })?;
                            Some(
                                a.text(TextRole::Code)
                                    .text_color(charts::color(a, index))
                                    .child(format!("{} · {:.4}", line.label, sample.1)),
                            )
                        })
                }));
        let active_range = self.chart_interaction.range;
        let range_summary = active_range.map(|(from, to)| {
            let count = times
                .iter()
                .filter(|&&time| time >= from && time <= to)
                .count();
            a.text(TextRole::Caption).child(format!(
                "{} a {} · {count} instantes",
                sample_time(from),
                sample_time(to)
            ))
        });
        let clear =
            (active_range.is_some() || self.chart_interaction.selected.is_some()).then(|| {
                a.button(
                    "metric-clear-selection",
                    "Limpar seleção",
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(|view, _, _, cx| {
                    view.chart_interaction = Interaction::default();
                    cx.notify();
                }))
            });
        let navigation = focus
            .and_then(|focus| times.binary_search_by(|time| time.total_cmp(&focus)).ok())
            .map(|index| {
                let last = times.len() - 1;
                div()
                    .flex()
                    .gap(spacing.gap())
                    .children(
                        [
                            (
                                "metric-previous-sample",
                                "Anterior",
                                index.saturating_sub(1),
                            ),
                            ("metric-next-sample", "Próxima", (index + 1).min(last)),
                        ]
                        .map(|(id, label, next)| {
                            let time = times[next];
                            a.button(id, label, ButtonStyle::Outline, None)
                                .disabled(index == next)
                                .on_click(cx.listener(move |view, _, _, cx| {
                                    view.chart_interaction.hover = None;
                                    view.chart_interaction.selected = Some(time);
                                    cx.notify();
                                }))
                        }),
                    )
                    .child(a.text(TextRole::Caption).child(sample_time(times[index])))
            });
        div()
            .flex()
            .flex_col()
            .gap(spacing.gap())
            .children(gauge.then_some(stats))
            .children(gauge_switch)
            .child(
                a.panel()
                    .p(spacing.gap())
                    .gap(spacing.gap())
                    .child(plot)
                    .child(legend)
                    .children(navigation)
                    .child(readings)
                    .children(range_summary)
                    .children(clear),
            )
            .into_any_element()
    }
}

fn sample_time(epoch_seconds: f64) -> String {
    chrono::DateTime::from_timestamp_millis((epoch_seconds * 1000.) as i64).map_or_else(
        || format!("{epoch_seconds:.0} UTC"),
        |time| time.format("%d/%m/%Y %H:%M:%S UTC").to_string(),
    )
}
impl Render for View {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let s = a.spacing();
        let body = match (&self.api, &self.catalog) {
            (None, _) => a
                .text(TextRole::Body)
                .child("Conecte um perfil com a API HTTP para ver métricas.")
                .into_any_element(),
            (_, None) => a
                .text(TextRole::Body)
                .child("Consultando o catálogo…")
                .into_any_element(),
            (_, Some(Err(error))) => a
                .text(TextRole::Body)
                .text_color(a.palette().danger.gpui())
                .child(error.clone())
                .into_any_element(),
            (_, Some(Ok(items))) if items.is_empty() => a
                .text(TextRole::Body)
                .child("O banco não tem métricas cadastradas.")
                .into_any_element(),
            (_, Some(Ok(items))) => {
                let list = div()
                    .id("metric-catalog")
                    .test_support()
                    .overflow_y_scroll()
                    .flex()
                    .flex_col()
                    .gap(s.gap())
                    .min_w(px(185.))
                    .w(px(280.))
                    .children(items.iter().enumerate().map(|(index, metric)| {
                        a.button(
                            ("metric-selector", index),
                            format!("{} · {}", metric.path, metric.kind),
                            ButtonStyle::Segment {
                                selected: self.selected == Some(index),
                            },
                            None,
                        )
                        .on_click(
                            cx.listener(move |view, _, window, cx| view.select(index, window, cx)),
                        )
                    }));
                let detail = self
                    .selected
                    .and_then(|index| items.get(index))
                    .map_or_else(
                        || {
                            a.text(TextRole::Body)
                                .child("Selecione uma métrica no catálogo.")
                                .into_any_element()
                        },
                        |metric| {
                            let series = match &self.series {
                                None => a
                                    .text(TextRole::Body)
                                    .child("Consultando a série temporal…")
                                    .into_any_element(),
                                Some(Err(error)) => a
                                    .text(TextRole::Body)
                                    .text_color(a.palette().danger.gpui())
                                    .child(error.clone())
                                    .into_any_element(),
                                Some(Ok(series)) => self.chart(metric, series, cx),
                            };
                            let ranges =
                                WINDOWS.into_iter().enumerate().map(|(index, (name, _))| {
                                    a.button(
                                        ("metric-range", index),
                                        name,
                                        ButtonStyle::Segment {
                                            selected: self.range == index,
                                        },
                                        None,
                                    )
                                    .on_click(cx.listener(
                                        move |view, _, window, cx| {
                                            view.range = index;
                                            if let Some(metric) = view.selected {
                                                view.select(metric, window, cx);
                                            }
                                        },
                                    ))
                                });
                            div()
                                .flex()
                                .flex_col()
                                .gap(s.gap())
                                .child(a.text(TextRole::Heading).child(metric.path.clone()))
                                .child(a.text(TextRole::Caption).child(format!(
                                    "{} · {}",
                                    metric.role,
                                    metric.unit.as_deref().unwrap_or("sem unidade")
                                )))
                                .child(div().flex().gap(s.gap()).children(ranges))
                                .child(series)
                                .into_any_element()
                        },
                    );
                div()
                    .flex()
                    .gap(s.section_inset())
                    .min_h_0()
                    .flex_1()
                    .child(list)
                    .child(div().min_w_0().flex_1().child(detail))
                    .into_any_element()
            }
        };
        div()
            .size_full()
            .flex()
            .flex_col()
            .gap(s.section_inset())
            .p(s.section_inset())
            .child(
                div().child(
                    a.button(
                        "refresh-metrics",
                        "Atualizar catálogo",
                        ButtonStyle::Outline,
                        None,
                    )
                    .disabled(self.api.is_none() || self.catalog.is_none())
                    .on_click(cx.listener(|view, _, window, cx| view.refresh(window, cx))),
                ),
            )
            .child(body)
    }
}
