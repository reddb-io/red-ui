use std::{borrow::Borrow, collections::HashMap, hash::Hash, ops::AddAssign};

/// Numeric readings accepted for totals and KPI rankings. A non-finite
/// reading behaves like None. Integer inputs retain their original precision.
pub trait DashboardValue: Copy + AddAssign + PartialOrd {
    /// Whether this reading can participate in a total or comparison.
    fn is_finite(self) -> bool {
        true
    }
}

macro_rules! integer_readings {
    ($($t:ty),*) => { $(impl DashboardValue for $t {})* };
}
integer_readings!(
    u8, u16, u32, u64, u128, usize, i8, i16, i32, i64, i128, isize
);

impl DashboardValue for f32 {
    fn is_finite(self) -> bool {
        f32::is_finite(self)
    }
}

impl DashboardValue for f64 {
    fn is_finite(self) -> bool {
        f64::is_finite(self)
    }
}

/// One group of applied rows, including rows with no measurement.
#[derive(Debug)]
pub struct DashboardGroup<K, N> {
    /// Stable identity shared by the table, chart and filter action.
    pub key: K,
    /// Number of source rows in this group.
    pub count: usize,
    /// Rows with no reading.
    pub missing: usize,
    /// Sum of the measured rows, including zero, or None if none were measured.
    pub total: Option<N>,
}

/// Aggregates across the entire filtered result, before local sorting or paging.
#[derive(Debug)]
pub struct DashboardSummary<K, N> {
    /// Number of source rows.
    pub count: usize,
    /// Rows with no reading.
    pub missing: usize,
    /// Total across groups, or None when all readings are missing.
    pub total: Option<N>,
    groups: Vec<DashboardGroup<K, N>>,
    indices: HashMap<K, usize>,
}

impl<K: Eq + Hash, N> DashboardSummary<K, N> {
    /// Groups in first occurrence order.
    pub fn groups(&self) -> &[DashboardGroup<K, N>] {
        &self.groups
    }

    /// Look up a group by identity, independent of chart or table position.
    pub fn group<Q: Eq + Hash + ?Sized>(&self, key: &Q) -> Option<&DashboardGroup<K, N>>
    where
        K: Borrow<Q>,
    {
        self.indices.get(key).map(|&index| &self.groups[index])
    }
}

/// Summarize (group key, reading) pairs in a single pass. Keep raw units until
/// presentation. Supply None for unavailable readings and use a numeric type
/// wide enough to hold the accumulated total.
pub fn summarize_dashboard<K: Eq + Hash + Clone, N: DashboardValue>(
    rows: impl IntoIterator<Item = (K, Option<N>)>,
) -> DashboardSummary<K, N> {
    let mut groups = Vec::new();
    let mut indices = HashMap::new();
    let mut count = 0;
    let mut missing = 0;
    let mut total = None;
    for (key, value) in rows {
        let index = indices.entry(key).or_insert_with_key(|key| {
            groups.push(DashboardGroup {
                key: key.clone(),
                count: 0,
                missing: 0,
                total: None,
            });
            groups.len() - 1
        });
        let group = &mut groups[*index];
        count += 1;
        group.count += 1;
        if let Some(value) = value.filter(|n| n.is_finite()) {
            for sum in [&mut total, &mut group.total] {
                match sum {
                    Some(n) => *n += value,
                    None => *sum = Some(value),
                }
            }
        } else {
            missing += 1;
            group.missing += 1;
        }
    }
    DashboardSummary {
        count,
        missing,
        total,
        groups,
        indices,
    }
}

/// Pick a KPI drill-down target from distinct choices in report order.
/// Return None from score to exclude an item. Keep the first tie and suppress
/// a shortcut if only one choice is present.
pub fn dashboard_leader<T, N: DashboardValue>(
    choices: &[T],
    score: impl Fn(&T) -> Option<N>,
) -> Option<&T> {
    if choices.len() < 2 {
        return None;
    }
    let mut best = None;
    for item in choices {
        if let Some(value) = score(item)
            && value.is_finite()
            && best.as_ref().is_none_or(|(_, high)| value > *high)
        {
            best = Some((item, value));
        }
    }
    best.map(|(item, _)| item)
}
