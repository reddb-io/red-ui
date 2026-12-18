use serde::{Deserialize, Serialize};

/// Axis-aligned world-space bounding box.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Bounds {
    #[serde(alias = "min_x")]
    pub min_x: f64,
    #[serde(alias = "min_y")]
    pub min_y: f64,
    #[serde(alias = "max_x")]
    pub max_x: f64,
    #[serde(alias = "max_y")]
    pub max_y: f64,
}

impl Bounds {
    pub fn width(&self) -> f64 {
        (self.max_x - self.min_x).max(0.0)
    }

    pub fn height(&self) -> f64 {
        (self.max_y - self.min_y).max(0.0)
    }

    pub fn center(&self) -> (f64, f64) {
        (
            (self.min_x + self.max_x) * 0.5,
            (self.min_y + self.max_y) * 0.5,
        )
    }
}

/// Shared camera / pan-zoom viewport transform (`screen = world * zoom + (x, y)`).
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct Viewport {
    pub x: f64,
    pub y: f64,
    pub zoom: f64,
}

impl Default for Viewport {
    fn default() -> Self {
        Self {
            x: 0.0,
            y: 0.0,
            zoom: 1.0,
        }
    }
}

impl Viewport {
    pub const MIN_ZOOM: f64 = 0.1;
    pub const MAX_ZOOM: f64 = 12.0;

    pub fn world_to_screen(&self, wx: f64, wy: f64) -> (f64, f64) {
        (wx * self.zoom + self.x, wy * self.zoom + self.y)
    }

    pub fn screen_to_world(&self, sx: f64, sy: f64) -> (f64, f64) {
        let z = self.zoom.max(Self::MIN_ZOOM);
        ((sx - self.x) / z, (sy - self.y) / z)
    }

    /// Fits `bounds` inside a stage of `(stage_w, stage_h)` with `padding` px margin.
    pub fn fit_bounds(bounds: Bounds, stage_w: f64, stage_h: f64, padding: f64) -> Self {
        let avail_w = (stage_w - padding * 2.0).max(1.0);
        let avail_h = (stage_h - padding * 2.0).max(1.0);
        let bw = bounds.width().max(1.0);
        let bh = bounds.height().max(1.0);
        let zoom = (avail_w / bw)
            .min(avail_h / bh)
            .clamp(Self::MIN_ZOOM, Self::MAX_ZOOM);
        let (cx, cy) = bounds.center();
        Self {
            x: stage_w * 0.5 - cx * zoom,
            y: stage_h * 0.5 - cy * zoom,
            zoom,
        }
    }

    /// Zooms by `factor` anchored around screen-space point `(anchor_x, anchor_y)`.
    pub fn zoom_at_point(&self, factor: f64, anchor_x: f64, anchor_y: f64) -> Self {
        let next_zoom = (self.zoom * factor).clamp(Self::MIN_ZOOM, Self::MAX_ZOOM);
        let (wx, wy) = self.screen_to_world(anchor_x, anchor_y);
        Self {
            x: anchor_x - wx * next_zoom,
            y: anchor_y - wy * next_zoom,
            zoom: next_zoom,
        }
    }
}

/// Smart clamped anchor coordinates for a floating translucent chart tooltip.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TooltipPlacement {
    pub left: f64,
    pub top: f64,
    #[serde(alias = "flip_x")]
    pub flip_x: bool,
    #[serde(alias = "flip_y")]
    pub flip_y: bool,
}

/// Computes smart clamped tooltip placement so a floating hover card never
/// clips outside its chart container or covers the hovered mark.
///
/// Held 1:1 with Web `computeTooltipPlacement` by the shared golden vectors:
/// the card flips left past 52% of the width once it has 140px of room, flips
/// up past 55% of the height, keeps its flipped anchor at least one card width
/// (240px) from the left edge, and stays inside containers narrower than 200px.
pub fn compute_tooltip_placement(
    x: f64,
    y: f64,
    container_w: f64,
    container_h: f64,
    offset: f64,
) -> TooltipPlacement {
    let safe_w = container_w.max(1.0);
    let safe_h = container_h.max(1.0);
    // `min` before `max` keeps the left/top inset when the container is under 8px.
    let clamped_x = x.min(safe_w - 4.0).max(4.0);
    let clamped_y = y.min(safe_h - 4.0).max(4.0);
    let flip_x = clamped_x > safe_w * 0.52 && clamped_x >= 140.0;
    let flip_y = clamped_y > safe_h * 0.55;
    let left = if flip_x {
        (clamped_x - offset).max((safe_w - 4.0).min(240.0))
    } else if safe_w < 200.0 {
        (clamped_x + offset).min((safe_w - 96.0).max(4.0)).max(4.0)
    } else {
        clamped_x + offset
    };
    TooltipPlacement {
        left,
        top: if flip_y {
            clamped_y - offset
        } else {
            clamped_y + offset
        },
        flip_x,
        flip_y,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn zoom_at_point_keeps_anchor_world_coordinates_invariant() {
        let vp = Viewport::fit_bounds(
            Bounds {
                min_x: -100.0,
                min_y: -50.0,
                max_x: 100.0,
                max_y: 50.0,
            },
            800.0,
            400.0,
            40.0,
        );
        let anchor = (250.0, 140.0);
        let before = vp.screen_to_world(anchor.0, anchor.1);
        let zoomed = vp.zoom_at_point(1.5, anchor.0, anchor.1);
        let after = zoomed.screen_to_world(anchor.0, anchor.1);
        assert!((before.0 - after.0).abs() < 1e-6);
        assert!((before.1 - after.1).abs() < 1e-6);
    }
}
