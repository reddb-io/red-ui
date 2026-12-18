//! Real-time streaming primitives shared between Web (TS mirror) and GPUI.
//!
//! Provides a bounded timestamped `RingStream` with non-destructive pause/catch-up
//! semantics and a `YAxisHysteresis` stabilizer so high-frequency live charts expand
//! immediately on spikes without violently jittering downward on every tick.

use super::downsample::SamplePoint;
use super::scales::Domain;
use serde::{Deserialize, Serialize};
use std::collections::VecDeque;

/// Bounded, timestamp-ordered stream with pause/resume snapshot semantics.
#[derive(Clone, Debug)]
pub struct RingStream {
    buffer: VecDeque<SamplePoint>,
    frozen_snapshot: Vec<SamplePoint>,
    max_points: usize,
    window_ms: Option<f64>,
    paused: bool,
    pending_while_paused: usize,
    received: usize,
    latest_x: f64,
}

impl RingStream {
    pub fn new(max_points: usize, window_ms: Option<f64>) -> Self {
        Self {
            buffer: VecDeque::with_capacity(max_points.max(1)),
            frozen_snapshot: Vec::new(),
            max_points: max_points.max(1),
            window_ms: window_ms.filter(|w| w.is_finite() && *w > 0.0),
            paused: false,
            pending_while_paused: 0,
            received: 0,
            latest_x: f64::NEG_INFINITY,
        }
    }

    /// Inserts or replaces an observation by timestamp, enforcing retention bounds.
    pub fn upsert(&mut self, point: SamplePoint) {
        if !point.x.is_finite() || !point.y.is_finite() {
            return;
        }
        self.received += 1;
        if self.paused {
            self.pending_while_paused += 1;
        }
        if point.x > self.latest_x {
            self.latest_x = point.x;
        }
        if let Some(window) = self.window_ms {
            if point.x < self.latest_x - window {
                return;
            }
        }
        if let Some(last) = self.buffer.back_mut() {
            if (last.x - point.x).abs() < f64::EPSILON {
                last.y = point.y;
                return;
            }
        }
        if self.buffer.back().is_none_or(|b| b.x < point.x) {
            self.buffer.push_back(point);
        } else {
            let pos = self
                .buffer
                .iter()
                .position(|p| p.x >= point.x)
                .unwrap_or(self.buffer.len());
            if let Some(existing) = self.buffer.get_mut(pos) {
                if (existing.x - point.x).abs() < f64::EPSILON {
                    existing.y = point.y;
                } else {
                    self.buffer.insert(pos, point);
                }
            } else {
                self.buffer.push_back(point);
            }
        }
        self.trim();
    }

    fn trim(&mut self) {
        while self.buffer.len() > self.max_points {
            self.buffer.pop_front();
        }
        if let Some(window) = self.window_ms {
            while let Some(front) = self.buffer.front() {
                if front.x < self.latest_x - window {
                    self.buffer.pop_front();
                } else {
                    break;
                }
            }
        }
    }

    /// Freezes the visible view while continuing to receive and retain live updates.
    pub fn pause(&mut self) {
        if !self.paused {
            self.paused = true;
            self.pending_while_paused = 0;
            self.frozen_snapshot = self.buffer.iter().copied().collect();
        }
    }

    /// Resumes live display, immediately catching up to the newest retained buffer.
    pub fn resume(&mut self) {
        if self.paused {
            self.paused = false;
            self.pending_while_paused = 0;
            self.frozen_snapshot.clear();
        }
    }

    pub fn is_paused(&self) -> bool {
        self.paused
    }

    pub fn pending_while_paused(&self) -> usize {
        self.pending_while_paused
    }

    pub fn received(&self) -> usize {
        self.received
    }

    pub fn visible_points(&self) -> Vec<SamplePoint> {
        if self.paused {
            self.frozen_snapshot.clone()
        } else {
            self.buffer.iter().copied().collect()
        }
    }
}

/// Stabilizes the Y-axis domain of live streaming charts: expands instantly when
/// data exceeds current bounds, and decays smoothly downward with headroom so
/// high-frequency charts never jitter vertically.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct YAxisHysteresis {
    current: Option<Domain>,
    /// Extra breathing room added above/below when expanding (e.g. `0.10` = 10%).
    #[serde(alias = "headroom_ratio")]
    pub headroom_ratio: f64,
    /// Exponential shrink factor per update when data retreats (e.g. `0.08`).
    #[serde(alias = "decay_rate")]
    pub decay_rate: f64,
    /// Optional hard floor (e.g. `Some(0.0)` for throughput / latency).
    pub floor: Option<f64>,
}

impl Default for YAxisHysteresis {
    fn default() -> Self {
        Self {
            current: None,
            headroom_ratio: 0.10,
            decay_rate: 0.08,
            floor: None,
        }
    }
}

impl YAxisHysteresis {
    pub fn new(headroom_ratio: f64, decay_rate: f64, floor: Option<f64>) -> Self {
        Self {
            current: None,
            headroom_ratio: headroom_ratio.clamp(0.0, 0.5),
            decay_rate: decay_rate.clamp(0.0, 1.0),
            floor,
        }
    }

    pub fn update(&mut self, observed: Domain) -> Domain {
        let span = (observed.max - observed.min).abs().max(1e-6);
        let pad = span * self.headroom_ratio;
        let target_min = match self.floor {
            Some(f) => (observed.min - pad).min(f).max(f.min(observed.min)),
            None => observed.min - pad,
        };
        let target_max = observed.max + pad;

        let next = match self.current {
            None => Domain {
                min: target_min,
                max: target_max,
            },
            Some(prev) => {
                // Expand instantly on spike/dip; decay gradually when receding.
                let min = if observed.min < prev.min {
                    target_min
                } else {
                    prev.min + (target_min - prev.min) * self.decay_rate
                };
                let max = if observed.max > prev.max {
                    target_max
                } else {
                    prev.max + (target_max - prev.max) * self.decay_rate
                };
                Domain {
                    min: min.min(observed.min),
                    max: max.max(observed.max),
                }
            }
        };
        self.current = Some(next);
        next
    }

    pub fn reset(&mut self) {
        self.current = None;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ring_stream_freezes_snapshot_and_counts_pending_while_paused() {
        let mut stream = RingStream::new(5, None);
        for i in 0..4 {
            stream.upsert(SamplePoint {
                x: i as f64 * 100.0,
                y: i as f64,
            });
        }
        assert_eq!(stream.visible_points().len(), 4);

        stream.pause();
        stream.upsert(SamplePoint { x: 400.0, y: 40.0 });
        stream.upsert(SamplePoint { x: 500.0, y: 50.0 });
        assert!(stream.is_paused());
        assert_eq!(stream.pending_while_paused(), 2);
        assert_eq!(stream.visible_points().len(), 4);

        stream.resume();
        assert!(!stream.is_paused());
        assert_eq!(stream.pending_while_paused(), 0);
        let pts = stream.visible_points();
        assert_eq!(pts.len(), 5);
        assert_eq!(pts.last().unwrap().y, 50.0);
    }

    #[test]
    fn hysteresis_expands_immediately_and_decays_gradually() {
        let mut h = YAxisHysteresis::new(0.1, 0.1, Some(0.0));
        let d1 = h.update(Domain { min: 0.0, max: 100.0 });
        assert!(d1.max >= 110.0);

        // Spike to 300 expands immediately.
        let d2 = h.update(Domain { min: 0.0, max: 300.0 });
        assert!(d2.max >= 330.0);

        // Returning to 100 decays gently rather than snapping.
        let d3 = h.update(Domain { min: 0.0, max: 100.0 });
        assert!(d3.max < d2.max && d3.max > 250.0);
    }
}
