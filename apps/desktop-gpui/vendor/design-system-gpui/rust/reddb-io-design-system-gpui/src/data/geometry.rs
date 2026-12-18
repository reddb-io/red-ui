//! Pure geometry shared by the native Data components.
//!
//! One rule holds here: the number a chart prints and the length it draws come
//! from the same ratio. A mark too small to see keeps a minimum in pixels at the
//! call site (`min_w`, `min_h`); it never gets a larger ratio.

use super::charts_dense::FlameNode;

/// `value / total` as it is: above one when the value exceeds the total, zero
/// when either side cannot be measured.
pub(crate) fn share(value: f64, total: f64) -> f64 {
    if value.is_finite() && total.is_finite() && total > 0.0 {
        value / total
    } else {
        0.0
    }
}

/// A share as a length inside its track.
pub(crate) fn drawn(share: f64) -> f32 {
    share.clamp(0.0, 1.0) as f32
}

/// The largest positive finite value, or zero. It has no floor, so a series
/// that lives below one still fills its plot.
pub(crate) fn peak(values: impl IntoIterator<Item = f64>) -> f64 {
    values
        .into_iter()
        .filter(|v| v.is_finite())
        .fold(0.0, f64::max)
}

/// A share as text: whole percentages stay whole, the rest keep one decimal.
pub(crate) fn percent_text(share: f64) -> String {
    let tenths = (share * 1000.0).round() / 10.0 + 0.0;
    if tenths.fract() == 0.0 {
        format!("{tenths:.0}%")
    } else {
        format!("{tenths:.1}%")
    }
}

/// A span on an axis, as fractions of the axis length.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct Span {
    pub start: f32,
    pub length: f32,
}

/// Places `[start, start + length]` on a track of length one, cutting what
/// falls outside it.
pub(crate) fn span_on_track(start: f64, length: f64) -> Span {
    let start = if start.is_finite() { start } else { 0.0 };
    let from = start.clamp(0.0, 1.0);
    let to = if length.is_finite() {
        (start + length.max(0.0)).clamp(from, 1.0)
    } else {
        from
    };
    Span {
        start: from as f32,
        length: (to - from) as f32,
    }
}

/// A vertical scale that always contains zero: positive values rise from the
/// zero line and negative values hang below it.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct ZeroScale {
    min: f64,
    max: f64,
}

impl ZeroScale {
    pub fn new(values: impl IntoIterator<Item = f64>) -> Self {
        let (min, max) = values
            .into_iter()
            .filter(|v| v.is_finite())
            .fold((0.0_f64, 0.0_f64), |(low, high), v| {
                (low.min(v), high.max(v))
            });
        Self { min, max }
    }

    /// The bar for `[from, to]`, measured from the top of the plot.
    pub fn between(&self, from: f64, to: f64) -> Span {
        let span = self.max - self.min;
        if span <= 0.0 || !from.is_finite() || !to.is_finite() {
            return Span {
                start: if span > 0.0 {
                    (self.max / span) as f32
                } else {
                    1.0
                },
                length: 0.0,
            };
        }
        Span {
            start: ((self.max - from.max(to)) / span) as f32,
            length: ((from - to).abs() / span) as f32,
        }
    }

    /// The bar for `value`, from the zero line.
    pub fn bar(&self, value: f64) -> Span {
        self.between(0.0, value)
    }

    /// The same bar on a horizontal axis, measured from the left edge.
    pub fn across(&self, from: f64, to: f64) -> Span {
        let bar = self.between(from, to);
        Span {
            start: (1.0 - bar.start - bar.length).max(0.0),
            length: bar.length,
        }
    }
}

/// How a horizon cell draws one value: `full` bands filled to the top and the
/// next one filled up to `rest`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct HorizonCell {
    pub full: usize,
    pub rest: f32,
}

pub(crate) fn horizon_cell(value: f64, max: f64, bands: usize) -> HorizonCell {
    let depth = share(value, max).clamp(0.0, 1.0) * bands as f64;
    let full = (depth.floor() as usize).min(bands);
    HorizonCell {
        full,
        rest: (depth - full as f64).clamp(0.0, 1.0) as f32,
    }
}

/// One frame of a flame graph, positioned under its parent.
pub(crate) struct FlameFrame<'a> {
    pub node: &'a FlameNode,
    pub span: Span,
}

/// Lays the tree out by depth. A frame starts where its parent starts, after
/// the siblings before it.
pub(crate) fn flame_frames(root: &FlameNode) -> Vec<Vec<FlameFrame<'_>>> {
    fn place<'a>(
        node: &'a FlameNode,
        at: f64,
        total: f64,
        depth: usize,
        out: &mut Vec<Vec<FlameFrame<'a>>>,
    ) {
        if out.len() <= depth {
            out.push(Vec::new());
        }
        out[depth].push(FlameFrame {
            node,
            span: span_on_track(at, share(node.value, total)),
        });
        let mut next = at;
        for child in &node.children {
            place(child, next, total, depth + 1, out);
            next += share(child.value, total).max(0.0);
        }
    }
    let mut out = Vec::new();
    place(root, 0.0, root.value, 0, &mut out);
    out
}

/// What a state name says about the thing it describes.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(crate) enum StateTone {
    Danger,
    Warning,
    Success,
    Info,
    Unknown,
}

const DANGER: &[&str] = &[
    "unhealthy",
    "offline",
    "error",
    "fail",
    "down",
    "broken",
    "critical",
    "unavailable",
];
const WARNING: &[&str] = &["degraded", "warn", "sync", "resync", "unstable"];
const SUCCESS: &[&str] = &["healthy", "leader", "online", "okay"];
const INFO: &[&str] = &["follower", "standby", "replica"];
const NEGATIONS: &[&str] = &["not", "no", "non", "without"];

/// Reads a state by whole words, so "unhealthy" is not "healthy" and "broken"
/// is not "ok". The web's `stateTone` follows the same table.
pub(crate) fn state_tone(state: &str) -> StateTone {
    let lower = state.to_lowercase();
    let words: Vec<&str> = lower
        .split(|c: char| !c.is_alphanumeric())
        .filter(|w| !w.is_empty())
        .collect();
    let says = |stems: &[&str]| {
        words
            .iter()
            .any(|word| stems.iter().any(|stem| word.starts_with(stem)))
    };
    let negated = words.iter().any(|word| NEGATIONS.contains(word));
    let good = says(SUCCESS) || words.contains(&"ok");
    match (negated, says(DANGER), says(WARNING), good, says(INFO)) {
        (true, false, false, true, _) => StateTone::Danger,
        (true, ..) => StateTone::Unknown,
        (_, true, ..) => StateTone::Danger,
        (_, _, true, ..) => StateTone::Warning,
        (_, _, _, true, _) => StateTone::Success,
        (_, _, _, _, true) => StateTone::Info,
        _ => StateTone::Unknown,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn close(a: f32, b: f32) {
        assert!((a - b).abs() < 1e-4, "{a} is not {b}");
    }

    #[test]
    fn a_share_is_printed_as_it_is_and_drawn_inside_its_track() {
        assert_eq!(percent_text(share(100.0, 10_000.0)), "1%");
        assert_eq!(percent_text(share(1.0, 300.0)), "0.3%");
        assert_eq!(percent_text(share(120.0, 100.0)), "120%");
        close(drawn(share(120.0, 100.0)), 1.0);
        close(drawn(share(100.0, 10_000.0)), 0.01);
        assert_eq!(share(5.0, 0.0), 0.0);
        assert_eq!(share(f64::NAN, 10.0), 0.0);
    }

    #[test]
    fn a_series_below_one_fills_its_plot() {
        let max = peak([0.1, 0.2, f64::NAN]);
        close(drawn(share(0.2, max)), 1.0);
        close(drawn(share(0.1, max)), 0.5);
        assert_eq!(peak([]), 0.0);
    }

    #[test]
    fn zero_has_no_bar_and_a_negative_hangs_below_the_zero_line() {
        let scale = ZeroScale::new([100.0, 0.0, -50.0]);
        let high = scale.bar(100.0);
        close(high.start, 0.0);
        close(high.length, 2.0 / 3.0);
        assert_eq!(scale.bar(0.0).length, 0.0);
        let low = scale.bar(-50.0);
        close(low.start, 2.0 / 3.0);
        close(low.length, 1.0 / 3.0);
    }

    #[test]
    fn a_waterfall_step_starts_where_the_last_one_ended() {
        let scale = ZeroScale::new([0.0, 100.0, 60.0]);
        let first = scale.across(0.0, 100.0);
        close(first.start, 0.0);
        close(first.length, 1.0);
        let second = scale.across(100.0, 60.0);
        close(second.start, 0.6);
        close(second.length, 0.4);
    }

    #[test]
    fn candle_bodies_sit_at_their_own_price() {
        let low = 90.0;
        let scale = ZeroScale::new([100.0, 110.0, 200.0, 210.0].map(|price| price - low));
        let first = scale.between(100.0 - low, 110.0 - low);
        let second = scale.between(200.0 - low, 210.0 - low);
        close(first.length, second.length);
        assert!(
            first.start > second.start,
            "the dearer candle is drawn higher"
        );
        assert_eq!(scale.between(50.0, 50.0).length, 0.0);
    }

    #[test]
    fn a_span_keeps_its_real_length_and_stays_on_the_track() {
        close(span_on_track(0.5, 1.0 / 365.0).length, 1.0 / 365.0);
        assert_eq!(span_on_track(0.8, 0.5).start, 0.8);
        close(span_on_track(0.8, 0.5).length, 0.2);
        close(span_on_track(1.0, 0.1).start, 1.0);
        close(span_on_track(-0.2, 0.5).length, 0.3);
    }

    #[test]
    fn a_horizon_cell_never_draws_a_peak_lower_than_the_middle() {
        assert_eq!(
            horizon_cell(0.0, 100.0, 3),
            HorizonCell { full: 0, rest: 0.0 }
        );
        let middle = horizon_cell(50.0, 100.0, 3);
        assert_eq!(middle.full, 1);
        close(middle.rest, 0.5);
        assert_eq!(
            horizon_cell(100.0, 100.0, 3),
            HorizonCell { full: 3, rest: 0.0 }
        );
    }

    #[test]
    fn a_flame_frame_sits_under_its_parent() {
        let node = |id: &'static str, value: f64, children: Vec<FlameNode>| FlameNode {
            id: id.into(),
            name: id.into(),
            value,
            children,
        };
        let root = node(
            "root",
            100.0,
            vec![
                node("a", 40.0, vec![]),
                node("b", 60.0, vec![node("b1", 60.0, vec![])]),
            ],
        );
        let levels = flame_frames(&root);
        assert_eq!(levels.len(), 3);
        close(levels[1][1].span.start, 0.4);
        assert_eq!(levels[2][0].node.id.as_ref(), "b1");
        close(levels[2][0].span.start, 0.4);
        close(levels[2][0].span.length, 0.6);
    }

    #[test]
    fn a_state_is_read_by_whole_words() {
        for (state, tone) in [
            ("healthy", StateTone::Success),
            ("OK", StateTone::Success),
            ("leader", StateTone::Success),
            ("unhealthy", StateTone::Danger),
            ("broken", StateTone::Danger),
            ("not healthy", StateTone::Danger),
            ("leader down", StateTone::Danger),
            ("failed", StateTone::Danger),
            ("degraded", StateTone::Warning),
            ("syncing", StateTone::Warning),
            ("healthy (syncing)", StateTone::Warning),
            ("replica", StateTone::Info),
            ("no errors", StateTone::Unknown),
            ("token", StateTone::Unknown),
            ("", StateTone::Unknown),
        ] {
            assert_eq!(state_tone(state), tone, "{state}");
        }
    }
}
