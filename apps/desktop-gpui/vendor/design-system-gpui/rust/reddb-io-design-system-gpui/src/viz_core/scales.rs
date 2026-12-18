use serde::{Deserialize, Serialize};

/// A finite, monotonically increasing numeric domain `[min, max]`.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct Domain {
    pub min: f64,
    pub max: f64,
}

impl Domain {
    pub fn new(min: f64, max: f64) -> Option<Self> {
        if min.is_finite() && max.is_finite() && min < max {
            Some(Self { min, max })
        } else {
            None
        }
    }

    pub fn span(&self) -> f64 {
        self.max - self.min
    }
}

/// Computes a safe finite domain from arbitrary samples, ignoring NaN/Inf.
/// Collapses empty input to `[0, 1]` and constant series to `[v - pad, v + pad]`.
pub fn finite_domain(values: &[f64], explicit: Option<Domain>) -> Domain {
    if let Some(domain) = explicit {
        return domain;
    }
    let mut low = f64::INFINITY;
    let mut high = f64::NEG_INFINITY;
    for &v in values {
        if v.is_finite() {
            if v < low {
                low = v;
            }
            if v > high {
                high = v;
            }
        }
    }
    if !low.is_finite() || !high.is_finite() {
        return Domain { min: 0.0, max: 1.0 };
    }
    if (high - low).abs() < f64::EPSILON {
        let pad = (low.abs() * 0.1).max(1.0);
        return Domain {
            min: low - pad,
            max: high + pad,
        };
    }
    Domain { min: low, max: high }
}

/// Linearly projects `value` from `domain` into `[range_start, range_end]`.
pub fn project(value: f64, domain: Domain, range_start: f64, range_end: f64) -> f64 {
    let span = domain.span();
    if span == 0.0 || !span.is_finite() {
        return range_start;
    }
    range_start + ((value - domain.min) / span) * (range_end - range_start)
}

/// Generates human-friendly "nice" tick values (1-2-5 step ladder) covering `domain`.
pub fn nice_ticks(domain: Domain, target_count: usize) -> Vec<f64> {
    let count = target_count.max(2) as f64;
    let raw_step = domain.span() / count;
    if raw_step <= 0.0 || !raw_step.is_finite() {
        return vec![domain.min, domain.max];
    }
    let mag = 10.0_f64.powf(raw_step.log10().floor());
    let norm = raw_step / mag;
    let nice_step = if norm <= 1.5 {
        1.0 * mag
    } else if norm <= 3.0 {
        2.0 * mag
    } else if norm <= 7.0 {
        5.0 * mag
    } else {
        10.0 * mag
    };
    let start = (domain.min / nice_step).floor() * nice_step;
    let end = (domain.max / nice_step).ceil() * nice_step;
    let mut ticks = Vec::new();
    let mut current = start;
    // Safety cap prevents floating-point runaway.
    let mut guard = 0usize;
    while current <= end + nice_step * 0.5 && guard < 128 {
        let cleaned = if current.abs() < nice_step * 1e-9 {
            0.0
        } else {
            current
        };
        ticks.push(cleaned);
        current += nice_step;
        guard += 1;
    }
    ticks
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct HistogramBin {
    pub x0: f64,
    pub x1: f64,
    pub count: usize,
}

/// Deterministic equal-width histogram binning keeping upper-edge values in the final bin.
pub fn histogram_bins(values: &[f64], bin_count: usize) -> Vec<HistogramBin> {
    let finite: Vec<f64> = values.iter().copied().filter(|v| v.is_finite()).collect();
    if finite.is_empty() {
        return Vec::new();
    }
    let bins = bin_count.max(1);
    let domain = finite_domain(&finite, None);
    let width = domain.span() / bins as f64;
    let mut out: Vec<HistogramBin> = (0..bins)
        .map(|i| HistogramBin {
            x0: domain.min + i as f64 * width,
            x1: if i + 1 == bins {
                domain.max
            } else {
                domain.min + (i + 1) as f64 * width
            },
            count: 0,
        })
        .collect();
    for value in finite {
        let raw = ((value - domain.min) / width).floor() as isize;
        let idx = raw.clamp(0, (bins - 1) as isize) as usize;
        out[idx].count += 1;
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn handles_empty_constant_and_non_finite_domains() {
        assert_eq!(finite_domain(&[], None), Domain { min: 0.0, max: 1.0 });
        assert_eq!(
            finite_domain(&[f64::NAN, f64::INFINITY], None),
            Domain { min: 0.0, max: 1.0 }
        );
        let constant = finite_domain(&[42.0, 42.0], None);
        assert!(constant.min < 42.0 && constant.max > 42.0);
    }

    #[test]
    fn nice_ticks_follow_1_2_5_ladder() {
        let ticks = nice_ticks(Domain { min: 0.0, max: 100.0 }, 5);
        assert_eq!(ticks, vec![0.0, 20.0, 40.0, 60.0, 80.0, 100.0]);
    }

    #[test]
    fn histogram_keeps_upper_edge_and_counts_all_finite_values() {
        let bins = histogram_bins(&[0.0, 2.5, 5.0, 10.0, f64::NAN], 4);
        assert_eq!(bins.len(), 4);
        let total: usize = bins.iter().map(|b| b.count).sum();
        assert_eq!(total, 4);
        assert_eq!(bins[3].count, 1);
    }
}
