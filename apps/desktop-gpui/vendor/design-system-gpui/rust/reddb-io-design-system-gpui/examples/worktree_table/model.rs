use reddb_design_system_gpui::data::{DashboardSummary, dashboard_leader, summarize_dashboard};
use serde::Deserialize;
use std::collections::BTreeMap;

#[derive(Clone, Default, PartialEq, Debug)]
pub struct Query {
    pub project: String,
    pub recent: bool,
    exact: bool,
}

impl Query {
    pub fn search(&mut self, value: &str) {
        if self.project != value {
            self.project = value.to_owned();
            self.exact = false;
        }
    }

    pub fn focus(&mut self, project: &str) {
        self.project = project.to_owned();
        self.exact = !project.is_empty();
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Inventory {
    week_start: String,
    pub as_of: String,
    records: Vec<Record>,
}

#[derive(Deserialize)]
struct Record {
    project: String,
    branch: String,
    revision: String,
    date: String,
    storage: Option<i64>,
}

pub fn reading(value: Option<i64>) -> String {
    let Some(hundredths) = value else {
        return "—".into();
    };
    // Same en-US grouping and precision as the web dashboard, using exact hundredths.
    let amount = hundredths.unsigned_abs();
    let mut whole = (amount / 100).to_string();
    let mut end = whole.len();
    while end > 3 {
        end -= 3;
        whole.insert(end, ',');
    }
    if hundredths < 0 {
        whole.insert(0, '-');
    }
    let fraction = amount % 100;
    if fraction != 0 {
        whole.push_str(format!(".{fraction:02}").trim_end_matches('0'));
    }
    format!("{whole} MiB")
}

pub struct Results {
    pub rows: Vec<[String; 5]>,
    pub storage: DashboardSummary<String, i64>,
    pub trend: Vec<f64>,
}

impl Results {
    pub fn largest(&self) -> Option<&str> {
        dashboard_leader(self.storage.groups(), |group| group.total).map(|group| group.key.as_str())
    }

    pub fn waiting(&self) -> Option<&str> {
        dashboard_leader(self.storage.groups(), |group| {
            (group.missing > 0).then_some(group.missing)
        })
        .map(|group| group.key.as_str())
    }
}

impl Inventory {
    pub fn results(&self, query: &Query) -> Results {
        let project = query.project.trim().to_lowercase();
        let mut days = BTreeMap::new();
        let mut rows = Vec::new();
        let matches = self.records.iter().filter(|row| {
            let matches = if query.exact {
                row.project == query.project
            } else {
                row.project.to_lowercase().contains(&project)
            };
            matches && (!query.recent || (row.date >= self.week_start && row.date <= self.as_of))
        });
        let storage = summarize_dashboard(matches.map(|row| {
            if let Some(value) = row.storage {
                *days.entry(&row.date).or_insert(0i64) += value;
            }
            rows.push([
                row.project.clone(),
                row.branch.clone(),
                row.date.clone(),
                reading(row.storage),
                row.revision.clone(),
            ]);
            (row.project.clone(), row.storage)
        }));
        let trend = days.into_values().map(|n| n as f64 / 100.).collect();
        Results {
            rows,
            storage,
            trend,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Deserialize)]
    struct Scenario {
        project: String,
        recent: bool,
        exact: bool,
        rows: Vec<String>,
        bars: Vec<Option<f64>>,
        total: Option<i64>,
        pending: usize,
        largest: Option<String>,
        waiting: Option<String>,
        trend: Vec<f64>,
    }

    #[test]
    fn formats_storage_in_hundredths_for_cells_and_metrics() {
        for (value, label) in [
            (None, "—"),
            (Some(0), "0 MiB"),
            (Some(1), "0.01 MiB"),
            (Some(110), "1.1 MiB"),
            (Some(1285767), "12,857.67 MiB"),
            (Some(100000001), "1,000,000.01 MiB"),
            (Some(-1), "-0.01 MiB"),
        ] {
            assert_eq!(reading(value), label);
        }
    }

    #[test]
    fn matches_the_shared_dashboard_scenarios() {
        let inventory: Inventory =
            serde_json::from_str(include_str!("../fixtures/worktrees.json")).unwrap();
        let scenarios: Vec<Scenario> =
            serde_json::from_str(include_str!("../fixtures/worktree-composition.json")).unwrap();
        for case in scenarios {
            let mut query = Query::default();
            query.recent = case.recent;
            if case.exact {
                query.focus(&case.project);
            } else {
                query.search(&case.project);
            }
            let result = inventory.results(&query);
            let rows: Vec<_> = result.rows.iter().map(|row| row[0].as_str()).collect();
            let bars: Vec<_> = result
                .storage
                .groups()
                .iter()
                .map(|g| g.total.map(|n| n as f64 / 100.))
                .collect();
            assert_eq!(rows, case.rows, "{query:?}");
            assert_eq!(bars, case.bars, "{query:?}");
            assert_eq!(result.storage.total, case.total, "{query:?}");
            assert_eq!(result.storage.missing, case.pending, "{query:?}");
            assert_eq!(result.largest(), case.largest.as_deref(), "{query:?}");
            assert_eq!(result.waiting(), case.waiting.as_deref(), "{query:?}");
            assert_eq!(result.trend, case.trend, "{query:?}");
        }
    }
}
