use reddb_design_system_gpui::data::{dashboard_leader, summarize_dashboard};
use serde::Deserialize;

#[derive(Deserialize)]
struct Case {
    name: String,
    rows: Vec<Row>,
    groups: Vec<Group>,
    total: Option<i64>,
    missing: usize,
    largest: Option<String>,
    waiting: Option<String>,
}

#[derive(Deserialize)]
struct Row {
    key: String,
    value: Option<i64>,
}

#[derive(Deserialize)]
struct Group {
    key: String,
    total: Option<i64>,
    count: usize,
    missing: usize,
}

#[test]
fn summaries_match_the_portable_data_kit() {
    let cases: Vec<Case> =
        serde_json::from_str(include_str!("../examples/fixtures/dashboard-summary.json")).unwrap();
    for case in cases {
        let report = summarize_dashboard(case.rows.iter().map(|row| (row.key.as_str(), row.value)));
        assert_eq!(report.count, case.rows.len(), "{}", case.name);
        assert_eq!(report.total, case.total, "{}", case.name);
        assert_eq!(report.missing, case.missing);
        assert_eq!(report.groups().len(), case.groups.len());
        for (got, expected) in report.groups().iter().zip(case.groups) {
            assert_eq!(got.key, expected.key);
            assert_eq!(got.total, expected.total);
            assert_eq!(got.count, expected.count);
            assert_eq!(got.missing, expected.missing);
            assert!(std::ptr::eq(got, report.group(got.key).unwrap()));
        }
        assert!(report.group("absent").is_none());
        let largest = dashboard_leader(report.groups(), |g| g.total);
        let waiting = dashboard_leader(report.groups(), |g| (g.missing > 0).then_some(g.missing));
        assert_eq!(largest.map(|g| g.key), case.largest.as_deref());
        assert_eq!(waiting.map(|g| g.key), case.waiting.as_deref());
    }
}

#[test]
fn skips_non_finite_readings_and_ranks_zero() {
    let readings = [f64::NAN, f64::INFINITY, f64::NEG_INFINITY, 0.0];
    let report = summarize_dashboard(readings.map(|n| ("key", Some(n))));
    assert_eq!(report.total, Some(0.0));
    assert_eq!(report.missing, 3);
    assert_eq!(dashboard_leader(&readings, |n| Some(*n)), Some(&0.0));
}
