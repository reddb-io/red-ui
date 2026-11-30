use super::{PAGE, data, detail, page, row, stack};
use crate::{
    SqlWorkspace,
    charts::{self, Dataset, Event, Interaction, Mark},
    document::SqlDocument,
    query::QueryResult,
};
use gpui_kit::component::{Disableable, WindowExt};
use gpui_kit::{
    Context, Div, InteractiveElement, ParentElement, StatefulInteractiveElement, Styled, div, px,
};
use reddb_gpui::{Appearance, ButtonStyle, TextRole};

const BUCKETS: [(&str, i64); 6] = [
    ("1 s", 1_000),
    ("10 s", 10_000),
    ("1 min", 60_000),
    ("5 min", 300_000),
    ("10 min", 600_000),
    ("1 h", 3_600_000),
];
const MAX_BUCKETS: i64 = 2048;

#[derive(Clone)]
struct Bucket {
    time: i64,
    count: usize,
    sum: f64,
}

fn buckets(samples: &[(&&String, &data::Sample)], requested: i64) -> (i64, Vec<Bucket>) {
    let start = samples[0].1.time;
    let end = samples.last().unwrap().1.time;
    let span = end.saturating_sub(start);
    let unit = requested.saturating_mul(((span / requested) / (MAX_BUCKETS - 1) + 1).max(1));
    let anchor = start.div_euclid(unit).saturating_mul(unit);
    let count = ((end.div_euclid(unit).saturating_mul(unit)).saturating_sub(anchor) / unit + 1)
        .min(MAX_BUCKETS);
    let mut result: Vec<_> = (0..count)
        .map(|index| Bucket {
            time: anchor.saturating_add(index.saturating_mul(unit)),
            count: 0,
            sum: 0.,
        })
        .collect();
    for (_, sample) in samples {
        let at = (sample.time.saturating_sub(anchor) / unit) as usize;
        if let Some(bucket) = result.get_mut(at) {
            bucket.count += 1;
            bucket.sum += sample.value;
        }
    }
    (unit, result)
}

fn date(time: i64) -> String {
    chrono::DateTime::from_timestamp_millis(time).map_or_else(
        || time.to_string(),
        |time| time.format("%d/%m/%Y %H:%M:%S UTC").to_string(),
    )
}

fn reset(doc: &mut SqlDocument) {
    doc.specialized.series_bucket = None;
    doc.specialized.series_chart = Interaction::default();
    doc.specialized.sample = None;
    doc.result_page = 0;
}

pub(super) fn render(
    a: &Appearance,
    doc: &SqlDocument,
    result: &QueryResult,
    rows: &[usize],
    cx: &mut Context<SqlWorkspace>,
) -> Div {
    let series = data::series(result, rows);
    if series.is_empty() {
        return stack(a).child(
            a.text(TextRole::Body)
                .child("Sem amostras com data e valor numérico."),
        );
    }
    let state = &doc.specialized;
    let selected = state
        .series
        .as_deref()
        .filter(|name| series.contains_key(*name));
    let selection = row(a).children(
        std::iter::once(None)
            .chain(series.keys().cloned().map(Some))
            .enumerate()
            .take(24)
            .map(|(index, name)| {
                let label = name.as_deref().unwrap_or("Todas as séries").to_owned();
                a.button(
                    ("series-choice", index),
                    label,
                    ButtonStyle::Segment {
                        selected: selected == name.as_deref(),
                    },
                    None,
                )
                .on_click(cx.listener(move |view, _, _, cx| {
                    if let Some(doc) = view.active_document_mut() {
                        doc.specialized.series = name.clone();
                        reset(doc);
                        cx.notify();
                    }
                }))
            }),
    );
    let values = state.series_values;
    let options = row(a).children(
        [
            ("series-rate", "Gravações por intervalo", false),
            ("series-value", "Valores", true),
        ]
        .map(|(id, label, next)| {
            a.button(
                id,
                label,
                ButtonStyle::Segment {
                    selected: values == next,
                },
                None,
            )
            .on_click(cx.listener(move |view, _, _, cx| {
                if let Some(doc) = view.active_document_mut() {
                    doc.specialized.series_values = next;
                    reset(doc);
                    cx.notify();
                }
            }))
        }),
    );
    let filtered: Vec<_> = series
        .iter()
        .filter(|(name, _)| selected.is_none_or(|selected| selected == name.as_str()))
        .collect();
    let mut samples = filtered
        .iter()
        .flat_map(|(name, samples)| samples.iter().map(move |sample| (name, sample)))
        .collect::<Vec<_>>();
    samples.sort_by_key(|(_, sample)| sample.time);
    let requested = state.series_bucket_ms.unwrap_or(60_000);
    let (actual, buckets) = buckets(&samples, requested);
    let mut times = if values {
        samples
            .iter()
            .map(|(_, sample)| sample.time as f64)
            .collect::<Vec<_>>()
    } else {
        buckets.iter().map(|bucket| bucket.time as f64).collect()
    };
    times.dedup();
    let data = if values {
        filtered
            .iter()
            .enumerate()
            .map(|(index, (_, points))| Dataset {
                points: points
                    .iter()
                    .map(|sample| (sample.time as f64, sample.value))
                    .collect(),
                color: charts::color(a, index),
            })
            .collect()
    } else {
        vec![Dataset {
            points: buckets
                .iter()
                .map(|bucket| (bucket.time as f64, bucket.count as f64))
                .collect(),
            color: charts::color(a, 0),
        }]
    };
    let hovered = state
        .series_chart
        .hover
        .and_then(|cursor| charts::nearest(&times, cursor));
    let cursor = hovered.or(state.series_chart.selected);
    let mut view_chart = state.series_chart;
    view_chart.hover = hovered;
    let snaps = times;
    let plot = charts::plot(
        a,
        "event-series-chart",
        data,
        if values { Mark::Line } else { Mark::Bar },
        charts::TimeUnit::Milliseconds,
        view_chart,
        move |view: &mut SqlWorkspace, event, cx| {
            if let Some(doc) = view.active_document_mut() {
                let chart = &mut doc.specialized.series_chart;
                chart.update(event);
                if matches!(event, Event::Up(_, _)) {
                    if chart.range.is_some() {
                        doc.specialized.series_bucket = None;
                    } else if let Some(selected) = chart
                        .selected
                        .and_then(|value| charts::nearest(&snaps, value))
                    {
                        chart.selected = Some(selected);
                        if !values {
                            doc.specialized.series_bucket = Some(selected as i64);
                            chart.range = None;
                        }
                    }
                    doc.result_page = 0;
                }
                cx.notify();
            }
        },
        cx,
    );
    let sizing = row(a).children((!values).then(|| {
        row(a).children(BUCKETS.into_iter().enumerate().map(|(i, (label, width))| {
            a.button(
                ("series-bucket-size", i),
                label,
                ButtonStyle::Segment {
                    selected: width == requested,
                },
                None,
            )
            .on_click(cx.listener(move |view, _, _, cx| {
                if let Some(doc) = view.active_document_mut() {
                    doc.specialized.series_bucket_ms = Some(width);
                    reset(doc);
                    cx.notify();
                }
            }))
        }))
    }));
    let owner = cx.entity().downgrade();
    let items = buckets.clone();
    let appearance = a.clone();
    let active_bucket = state
        .series_bucket
        .filter(|time| buckets.iter().any(|bucket| bucket.time == *time));
    let filter = row(a)
        .child(
            a.button(
                "series-pick-bucket",
                "Escolher intervalo",
                ButtonStyle::Outline,
                None,
            )
            .on_click(move |_, window, cx| {
                let owner = owner.clone();
                let items = items.clone();
                appearance.open_dialog(window, cx, "Inspecionar intervalo", move |a| {
                    div()
                        .id("event-buckets")
                        .overflow_y_scroll()
                        .max_h(px(340.))
                        .flex()
                        .flex_col()
                        .gap(a.spacing().gap())
                        .children(items.iter().enumerate().map(|(index, bucket)| {
                            let time = bucket.time;
                            let owner = owner.clone();
                            a.button(
                                ("series-bucket", index),
                                format!(
                                    "{} · {} gravações · soma {:.3}",
                                    date(time),
                                    bucket.count,
                                    bucket.sum
                                ),
                                ButtonStyle::Outline,
                                None,
                            )
                            .on_click(move |_, window, cx| {
                                let _ = owner.update(cx, |view, cx| {
                                    if let Some(doc) = view.active_document_mut() {
                                        doc.specialized.series_bucket = Some(time);
                                        doc.specialized.series_chart.range = None;
                                        doc.specialized.series_chart.selected = Some(time as f64);
                                        doc.result_page = 0;
                                        cx.notify();
                                    }
                                });
                                window.close_dialog(cx);
                            })
                        }))
                });
            }),
        )
        .children(
            (active_bucket.is_some() || state.series_chart.range.is_some()).then(|| {
                a.button(
                    "series-clear-range",
                    "Limpar seleção",
                    ButtonStyle::Outline,
                    None,
                )
                .on_click(cx.listener(|view, _, _, cx| {
                    if let Some(doc) = view.active_document_mut() {
                        reset(doc);
                        cx.notify();
                    }
                }))
            }),
        )
        .children((actual != requested && !values).then(|| {
            a.text(TextRole::Caption)
                .child(format!("Intervalo efetivo de {} s", actual / 1000))
        }));
    let mut visible: Vec<_> = samples
        .iter()
        .copied()
        .filter(|(_, sample)| {
            active_bucket.is_none_or(|start| {
                sample.time >= start && sample.time < start.saturating_add(actual)
            }) && state
                .series_chart
                .range
                .is_none_or(|(from, to)| sample.time as f64 >= from && sample.time as f64 <= to)
        })
        .collect();
    let shown = visible.len();
    let reading = if values {
        let index = cursor
            .and_then(|cursor| {
                samples
                    .iter()
                    .position(|(_, sample)| sample.time as f64 >= cursor)
            })
            .or(state.sample)
            .unwrap_or(samples.len() - 1)
            .min(samples.len() - 1);
        let (name, sample) = samples[index];
        row(a)
            .child(a.text(TextRole::Code).child(format!(
                "{name} · {} · {}",
                date(sample.time),
                sample.value
            )))
            .children(
                [
                    ("series-previous", "Anterior", index.saturating_sub(1)),
                    ("series-next", "Próxima", (index + 1).min(samples.len() - 1)),
                ]
                .map(|(id, label, next)| {
                    a.button(id, label, ButtonStyle::Outline, None)
                        .disabled(index == next)
                        .on_click(cx.listener(move |view, _, _, cx| {
                            if let Some(doc) = view.active_document_mut() {
                                doc.specialized.sample = Some(next);
                                doc.specialized.series_chart.selected = None;
                                cx.notify();
                            }
                        }))
                }),
            )
            .child(detail(
                a,
                "series-sample",
                "Inspecionar amostra".into(),
                data::row_object(result, sample.row),
                cx,
            ))
    } else {
        let bucket =
            cursor.and_then(|time| buckets.iter().find(|bucket| bucket.time == time as i64));
        row(a).children(bucket.map(|bucket| {
            a.text(TextRole::Code).child(format!(
                "{} · {} gravações · soma {:.3}",
                date(bucket.time),
                bucket.count,
                bucket.sum
            ))
        }))
    };
    let (offset, pagination) = page(a, doc, shown, cx);
    stack(a)
        .child(options)
        .child(selection)
        .child(sizing)
        .child(a.panel().p(a.spacing().gap()).child(plot))
        .child(reading)
        .child(filter)
        .child(
            a.text(TextRole::Caption)
                .child(format!("{shown} de {} eventos", samples.len())),
        )
        .child(pagination)
        .children(
            visible
                .drain(..)
                .skip(offset)
                .take(PAGE)
                .map(|(name, sample)| {
                    row(a)
                        .child(a.text(TextRole::Code).child(format!(
                            "{} · {name} · {}",
                            date(sample.time),
                            sample.value
                        )))
                        .child(detail(
                            a,
                            ("series-event", sample.row),
                            "Detalhes".into(),
                            data::row_object(result, sample.row),
                            cx,
                        ))
                }),
        )
}
