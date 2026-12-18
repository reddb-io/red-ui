use super::viewport::Bounds;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::f64::consts::TAU;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum GraphLayoutKind {
    #[default]
    Stress,
    Radial,
    Force,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct GraphNodeInput {
    pub id: String,
    pub label: String,
    pub group: usize,
    pub radius: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct GraphEdgeInput {
    pub id: String,
    pub source: String,
    pub target: String,
    pub weight: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PositionedNode {
    pub id: String,
    pub label: String,
    pub group: usize,
    pub radius: f64,
    pub x: f64,
    pub y: f64,
    pub degree: usize,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SceneEdge {
    pub id: String,
    pub source: String,
    pub target: String,
    #[serde(alias = "source_index")]
    pub source_index: usize,
    #[serde(alias = "target_index")]
    pub target_index: usize,
    pub weight: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct SceneGraph {
    pub layout: GraphLayoutKind,
    pub nodes: Vec<PositionedNode>,
    pub edges: Vec<SceneEdge>,
    pub bounds: Bounds,
}

/// Computes a deterministic 2D graph layout (`Stress`, `Radial`, or `Force`)
/// returning a renderer-agnostic `SceneGraph` with exact bounding box.
pub fn compute_layout(
    nodes_in: &[GraphNodeInput],
    edges_in: &[GraphEdgeInput],
    layout: GraphLayoutKind,
    iterations: usize,
) -> SceneGraph {
    let n = nodes_in.len();
    let index_by_id: HashMap<&str, usize> = nodes_in
        .iter()
        .enumerate()
        .map(|(i, node)| (node.id.as_str(), i))
        .collect();

    let mut degrees = vec![0usize; n];
    let mut edges = Vec::with_capacity(edges_in.len());
    for edge in edges_in {
        if let (Some(&si), Some(&ti)) = (
            index_by_id.get(edge.source.as_str()),
            index_by_id.get(edge.target.as_str()),
        ) {
            if si != ti {
                degrees[si] += 1;
                degrees[ti] += 1;
                edges.push(SceneEdge {
                    id: edge.id.clone(),
                    source: edge.source.clone(),
                    target: edge.target.clone(),
                    source_index: si,
                    target_index: ti,
                    weight: edge.weight.max(0.25),
                });
            }
        }
    }

    if n == 0 {
        return SceneGraph {
            layout,
            nodes: Vec::new(),
            edges,
            bounds: Bounds {
                min_x: -100.0,
                min_y: -100.0,
                max_x: 100.0,
                max_y: 100.0,
            },
        };
    }

    let mut xs = vec![0.0; n];
    let mut ys = vec![0.0; n];

    match layout {
        GraphLayoutKind::Radial => {
            // Sort hubs closer to center; group angles around concentric rings.
            let max_deg = degrees.iter().copied().max().unwrap_or(1).max(1) as f64;
            for i in 0..n {
                let ring = 1.0 - (degrees[i] as f64 / max_deg) * 0.72;
                let r = 60.0 + ring * (140.0 + (n as f64).sqrt() * 24.0);
                let angle = TAU * (i as f64 / n as f64) + (nodes_in[i].group as f64) * 0.12;
                xs[i] = r * angle.cos();
                ys[i] = r * angle.sin();
            }
        }
        GraphLayoutKind::Stress | GraphLayoutKind::Force => {
            // Golden-angle deterministic initialization (zero RNG drift).
            let golden = 2.399963229728653_f64;
            for i in 0..n {
                let r = 34.0 * ((i + 1) as f64).sqrt();
                let theta = i as f64 * golden + (nodes_in[i].group as f64) * 0.35;
                xs[i] = r * theta.cos();
                ys[i] = r * theta.sin();
            }

            let iters = iterations.clamp(1, 120);
            let k_repel = if matches!(layout, GraphLayoutKind::Force) {
                4800.0
            } else {
                2600.0
            };
            let k_spring = if matches!(layout, GraphLayoutKind::Force) {
                0.035
            } else {
                0.06
            };
            let ideal_len = if matches!(layout, GraphLayoutKind::Force) {
                110.0
            } else {
                88.0
            };

            let mut dx = vec![0.0; n];
            let mut dy = vec![0.0; n];
            for step in 0..iters {
                dx.fill(0.0);
                dy.fill(0.0);
                let cooling = 1.0 - (step as f64 / (iters as f64 + 1.0)) * 0.7;

                // Repulsion (capped O(n^2) for interactive graphs; cluster attraction keeps groups cohesive)
                for i in 0..n {
                    for j in (i + 1)..n {
                        let vx = xs[i] - xs[j];
                        let vy = ys[i] - ys[j];
                        let dist_sq = (vx * vx + vy * vy).max(16.0);
                        let dist = dist_sq.sqrt();
                        let same_group = nodes_in[i].group == nodes_in[j].group;
                        let force = (k_repel * if same_group { 0.72 } else { 1.15 }) / dist_sq;
                        let fx = (vx / dist) * force;
                        let fy = (vy / dist) * force;
                        dx[i] += fx;
                        dy[i] += fy;
                        dx[j] -= fx;
                        dy[j] -= fy;
                    }
                }

                // Spring attraction along edges
                for edge in &edges {
                    let i = edge.source_index;
                    let j = edge.target_index;
                    let vx = xs[j] - xs[i];
                    let vy = ys[j] - ys[i];
                    let dist = (vx * vx + vy * vy).sqrt().max(1.0);
                    let target = ideal_len / edge.weight.sqrt().clamp(0.6, 2.0);
                    let force = (dist - target) * k_spring;
                    let fx = (vx / dist) * force;
                    let fy = (vy / dist) * force;
                    dx[i] += fx;
                    dy[i] += fy;
                    dx[j] -= fx;
                    dy[j] -= fy;
                }

                // Gentle gravity toward origin
                for i in 0..n {
                    dx[i] -= xs[i] * 0.012;
                    dy[i] -= ys[i] * 0.012;
                    let step_len = (dx[i] * dx[i] + dy[i] * dy[i]).sqrt();
                    let cap = 24.0 * cooling;
                    if step_len > cap && step_len > 0.0 {
                        dx[i] = (dx[i] / step_len) * cap;
                        dy[i] = (dy[i] / step_len) * cap;
                    }
                    xs[i] += dx[i];
                    ys[i] += dy[i];
                }
            }
        }
    }

    let mut min_x = f64::INFINITY;
    let mut min_y = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_y = f64::NEG_INFINITY;

    let nodes: Vec<PositionedNode> = nodes_in
        .iter()
        .enumerate()
        .map(|(i, node)| {
            let r = node.radius.max(4.0);
            min_x = min_x.min(xs[i] - r);
            min_y = min_y.min(ys[i] - r);
            max_x = max_x.max(xs[i] + r);
            max_y = max_y.max(ys[i] + r);
            PositionedNode {
                id: node.id.clone(),
                label: node.label.clone(),
                group: node.group,
                radius: r,
                x: xs[i],
                y: ys[i],
                degree: degrees[i],
            }
        })
        .collect();

    SceneGraph {
        layout,
        nodes,
        edges,
        bounds: Bounds {
            min_x,
            min_y,
            max_x,
            max_y,
        },
    }
}

/// Result of 1-hop neighborhood focus-dimming on a `SceneGraph`.
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FocusedGraphState {
    #[serde(alias = "active_node")]
    pub active_node: Option<String>,
    #[serde(alias = "highlighted_nodes")]
    pub highlighted_nodes: HashSet<String>,
    #[serde(alias = "highlighted_edges")]
    pub highlighted_edges: HashSet<String>,
}

/// Computes the 1-hop connected neighborhood of `focus_id` for unified focus-dimming.
pub fn focus_neighborhood(scene: &SceneGraph, focus_id: Option<&str>) -> FocusedGraphState {
    let Some(target) = focus_id else {
        return FocusedGraphState::default();
    };
    let mut highlighted_nodes = HashSet::new();
    let mut highlighted_edges = HashSet::new();
    highlighted_nodes.insert(target.to_owned());

    for edge in &scene.edges {
        if edge.source == target || edge.target == target {
            highlighted_edges.insert(edge.id.clone());
            highlighted_nodes.insert(edge.source.clone());
            highlighted_nodes.insert(edge.target.clone());
        }
    }

    FocusedGraphState {
        active_node: Some(target.to_owned()),
        highlighted_nodes,
        highlighted_edges,
    }
}

/// Spatial quadtree for O(log N) pointer hit-testing on large graphs.
#[derive(Clone, Debug)]
pub struct Quadtree {
    bounds: Bounds,
    capacity: usize,
    entries: Vec<(usize, f64, f64, f64)>,
    children: Option<Box<[Quadtree; 4]>>,
}

impl Quadtree {
    pub fn build(scene: &SceneGraph) -> Self {
        let pad = 32.0;
        let bounds = Bounds {
            min_x: scene.bounds.min_x - pad,
            min_y: scene.bounds.min_y - pad,
            max_x: scene.bounds.max_x + pad,
            max_y: scene.bounds.max_y + pad,
        };
        let mut tree = Self::new(bounds, 8);
        for (i, node) in scene.nodes.iter().enumerate() {
            tree.insert(i, node.x, node.y, node.radius, 0);
        }
        tree
    }

    fn new(bounds: Bounds, capacity: usize) -> Self {
        Self {
            bounds,
            capacity,
            entries: Vec::new(),
            children: None,
        }
    }

    fn contains(&self, x: f64, y: f64) -> bool {
        x >= self.bounds.min_x
            && x <= self.bounds.max_x
            && y >= self.bounds.min_y
            && y <= self.bounds.max_y
    }

    fn insert(&mut self, idx: usize, x: f64, y: f64, r: f64, depth: usize) {
        if !self.contains(x, y) {
            return;
        }
        if self.children.is_none() && (self.entries.len() < self.capacity || depth >= 10) {
            self.entries.push((idx, x, y, r));
            return;
        }
        if self.children.is_none() {
            let (cx, cy) = self.bounds.center();
            let b = self.bounds;
            self.children = Some(Box::new([
                Self::new(
                    Bounds {
                        min_x: b.min_x,
                        min_y: b.min_y,
                        max_x: cx,
                        max_y: cy,
                    },
                    self.capacity,
                ),
                Self::new(
                    Bounds {
                        min_x: cx,
                        min_y: b.min_y,
                        max_x: b.max_x,
                        max_y: cy,
                    },
                    self.capacity,
                ),
                Self::new(
                    Bounds {
                        min_x: b.min_x,
                        min_y: cy,
                        max_x: cx,
                        max_y: b.max_y,
                    },
                    self.capacity,
                ),
                Self::new(
                    Bounds {
                        min_x: cx,
                        min_y: cy,
                        max_x: b.max_x,
                        max_y: b.max_y,
                    },
                    self.capacity,
                ),
            ]));
            let existing = std::mem::take(&mut self.entries);
            for (ei, ex, ey, er) in existing {
                self.insert_into_child(ei, ex, ey, er, depth + 1);
            }
        }
        self.insert_into_child(idx, x, y, r, depth + 1);
    }

    fn insert_into_child(&mut self, idx: usize, x: f64, y: f64, r: f64, depth: usize) {
        if let Some(children) = self.children.as_mut() {
            for child in children.iter_mut() {
                if child.contains(x, y) {
                    child.insert(idx, x, y, r, depth);
                    return;
                }
            }
        }
    }

    /// Returns the index of the nearest node within `(node.radius + tolerance)` of `(wx, wy)`.
    pub fn hit_test(&self, wx: f64, wy: f64, tolerance: f64) -> Option<usize> {
        let mut best: Option<(usize, f64)> = None;
        self.search(wx, wy, tolerance.max(0.0), &mut best);
        best.map(|(idx, _)| idx)
    }

    fn search(&self, wx: f64, wy: f64, pad: f64, best: &mut Option<(usize, f64)>) {
        // Conservative node radius bound (64px) ensures border-crossing hits are never missed.
        let margin = pad + 64.0;
        if wx < self.bounds.min_x - margin
            || wx > self.bounds.max_x + margin
            || wy < self.bounds.min_y - margin
            || wy > self.bounds.max_y + margin
        {
            return;
        }
        for &(idx, x, y, r) in &self.entries {
            let d = ((wx - x).powi(2) + (wy - y).powi(2)).sqrt();
            if d <= r + pad {
                if best.is_none_or(|(_, best_d)| d < best_d) {
                    *best = Some((idx, d));
                }
            }
        }
        if let Some(children) = self.children.as_ref() {
            for child in children.iter() {
                child.search(wx, wy, pad, best);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn deterministic_layout_focus_and_quadtree_hit_test_for_large_graph() {
        let nodes: Vec<GraphNodeInput> = (0..200)
            .map(|i| GraphNodeInput {
                id: format!("n{i}"),
                label: format!("Node {i}"),
                group: i % 6,
                radius: 10.0,
            })
            .collect();
        let edges: Vec<GraphEdgeInput> = (0..199)
            .map(|i| GraphEdgeInput {
                id: format!("e{i}"),
                source: format!("n{}", i / 3),
                target: format!("n{}", i + 1),
                weight: 1.0,
            })
            .collect();

        let scene_a = compute_layout(&nodes, &edges, GraphLayoutKind::Radial, 20);
        let scene_b = compute_layout(&nodes, &edges, GraphLayoutKind::Radial, 20);
        assert_eq!(scene_a, scene_b, "Layout must be 100% deterministic");

        let focus = focus_neighborhood(&scene_a, Some("n0"));
        assert!(focus.highlighted_nodes.contains("n0"));
        assert!(focus.highlighted_nodes.contains("n1"));
        assert!(focus.highlighted_edges.contains("e0"));
        assert!(!focus.highlighted_nodes.contains("n199"));

        let qt = Quadtree::build(&scene_a);
        let target = &scene_a.nodes[42];
        assert_eq!(qt.hit_test(target.x + 1.5, target.y - 1.5, 4.0), Some(42));
    }
}
