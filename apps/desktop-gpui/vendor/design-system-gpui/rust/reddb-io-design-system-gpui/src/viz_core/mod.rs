//! Pure, renderer-agnostic mathematical & spatial visualization core.
//!
//! Zero UI or platform dependencies: runs natively inside GPUI at 120fps and
//! targets `wasm32` / JSON SceneGraph parity for Svelte and React consumers.

pub mod downsample;
pub mod graph;
pub mod interaction;
pub mod scales;
pub mod stream;
pub mod viewport;

pub use downsample::{MinMaxAvgBucket, SamplePoint, downsample_minmax_avg, lttb_downsample};
pub use graph::{
    FocusedGraphState, GraphEdgeInput, GraphLayoutKind, GraphNodeInput, PositionedNode, Quadtree,
    SceneEdge, SceneGraph, compute_layout, focus_neighborhood,
};
pub use interaction::{
    CompactUnit, VizAnnotationTone, VizComparisonDelta, VizDensityProfile, VizDensityTier,
    VizEventAnnotation, VizInteraction, VizLegendPlacement, VizMotionLevel, VizMotionPolicy,
    VizPinnedPoint, VizReferenceLine, VizScaleMode, VizState, VizSyncSnapshot, VizSyncState,
    VizThresholdBand, compute_comparison_delta, format_compact_number, solve_label_collisions,
};
pub use scales::{Domain, HistogramBin, finite_domain, histogram_bins, nice_ticks, project};
pub use stream::{RingStream, YAxisHysteresis};
pub use viewport::{Bounds, TooltipPlacement, Viewport, compute_tooltip_placement};
