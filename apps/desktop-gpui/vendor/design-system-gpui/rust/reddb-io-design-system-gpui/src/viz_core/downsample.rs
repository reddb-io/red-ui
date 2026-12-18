use serde::{Deserialize, Serialize};

/// A 2D numeric sample for time-series / line / scatter downsampling.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct SamplePoint {
    pub x: f64,
    pub y: f64,
}

/// Largest-Triangle-Three-Buckets (LTTB) downsampling.
///
/// Reduces arbitrarily large time-series (100k+ points) to `threshold` points
/// while preserving visual spikes, valleys, and endpoints deterministically.
pub fn lttb_downsample(data: &[SamplePoint], threshold: usize) -> Vec<SamplePoint> {
    let n = data.len();
    if threshold == 0 {
        return Vec::new();
    }
    if n <= threshold || threshold <= 2 {
        if threshold == 1 && n >= 1 {
            return vec![data[0]];
        }
        if threshold == 2 && n >= 2 {
            return vec![data[0], data[n - 1]];
        }
        return data.to_vec();
    }

    let mut sampled = Vec::with_capacity(threshold);
    sampled.push(data[0]);

    let bucket_size = (n - 2) as f64 / (threshold - 2) as f64;
    let mut a_index = 0usize;

    for i in 0..(threshold - 2) {
        let range_start = ((i as f64) * bucket_size).floor() as usize + 1;
        let range_end = ((((i + 1) as f64) * bucket_size).floor() as usize + 1).min(n - 1);

        let next_start = range_end;
        let next_end = ((((i + 2) as f64) * bucket_size).floor() as usize + 1).min(n);

        let mut avg_x = 0.0;
        let mut avg_y = 0.0;
        let next_len = next_end.saturating_sub(next_start).max(1);
        for p in &data[next_start..next_end] {
            avg_x += p.x;
            avg_y += p.y;
        }
        avg_x /= next_len as f64;
        avg_y /= next_len as f64;

        let point_a = data[a_index];
        let mut max_area = -1.0_f64;
        let mut best_index = range_start;

        for (offset, p) in data[range_start..range_end].iter().enumerate() {
            let area = ((point_a.x - avg_x) * (p.y - point_a.y)
                - (point_a.x - p.x) * (avg_y - point_a.y))
                .abs()
                * 0.5;
            if area > max_area {
                max_area = area;
                best_index = range_start + offset;
            }
        }

        sampled.push(data[best_index]);
        a_index = best_index;
    }

    sampled.push(data[n - 1]);
    sampled
}

/// Bucket summary preserving both exact extremes (`min`, `max`) and mean (`avg`)
/// so telemetry spikes never vanish during downsampling of 100k+ point streams.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct MinMaxAvgBucket {
    pub x: f64,
    pub x0: f64,
    pub x1: f64,
    pub min: f64,
    pub max: f64,
    pub avg: f64,
    pub count: usize,
}

/// Downsamples a time-series into `buckets` min-max-avg envelopes.
///
/// Unlike LTTB alone, every spike (`max`) and dip (`min`) within each bucket is
/// strictly preserved, enabling simultaneous envelope bands + mean lines at 60fps.
pub fn downsample_minmax_avg(data: &[SamplePoint], buckets: usize) -> Vec<MinMaxAvgBucket> {
    let n = data.len();
    if n == 0 || buckets == 0 {
        return Vec::new();
    }
    if n <= buckets {
        return data
            .iter()
            .map(|p| MinMaxAvgBucket {
                x: p.x,
                x0: p.x,
                x1: p.x,
                min: p.y,
                max: p.y,
                avg: p.y,
                count: 1,
            })
            .collect();
    }

    let mut out = Vec::with_capacity(buckets);
    let step = n as f64 / buckets as f64;
    for i in 0..buckets {
        let start = ((i as f64) * step).floor() as usize;
        let end = ((((i + 1) as f64) * step).floor() as usize).min(n).max(start + 1);
        let slice = &data[start..end];
        if slice.is_empty() {
            continue;
        }
        let mut min_y = f64::INFINITY;
        let mut max_y = f64::NEG_INFINITY;
        let mut sum_y = 0.0;
        let mut finite_count = 0usize;
        for p in slice {
            if p.y.is_finite() {
                if p.y < min_y {
                    min_y = p.y;
                }
                if p.y > max_y {
                    max_y = p.y;
                }
                sum_y += p.y;
                finite_count += 1;
            }
        }
        if finite_count == 0 {
            continue;
        }
        let x0 = slice.first().unwrap().x;
        let x1 = slice.last().unwrap().x;
        out.push(MinMaxAvgBucket {
            x: (x0 + x1) * 0.5,
            x0,
            x1,
            min: min_y,
            max: max_y,
            avg: sum_y / finite_count as f64,
            count: finite_count,
        });
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preserves_endpoints_and_sharp_spike_across_100k_points() {
        let mut points: Vec<SamplePoint> = (0..100_000)
            .map(|i| SamplePoint {
                x: i as f64,
                y: (i as f64 * 0.01).sin(),
            })
            .collect();
        points[54_321].y = 999.0;

        let reduced = lttb_downsample(&points, 120);
        assert_eq!(reduced.len(), 120);
        assert_eq!(reduced[0], points[0]);
        assert_eq!(reduced[119], points[99_999]);
        assert!(
            reduced.iter().any(|p| (p.y - 999.0).abs() < 1e-6),
            "LTTB must preserve sharp outlier spike"
        );
    }

    #[test]
    fn minmax_avg_preserves_both_spike_and_dip_across_100k_points() {
        let mut points: Vec<SamplePoint> = (0..100_000)
            .map(|i| SamplePoint {
                x: i as f64,
                y: 10.0 + (i as f64 * 0.02).sin(),
            })
            .collect();
        points[12_345].y = 950.0;
        points[76_543].y = -420.0;

        let envelopes = downsample_minmax_avg(&points, 200);
        assert_eq!(envelopes.len(), 200);
        assert!(envelopes.iter().any(|b| (b.max - 950.0).abs() < 1e-6));
        assert!(envelopes.iter().any(|b| (b.min - (-420.0)).abs() < 1e-6));
    }
}
