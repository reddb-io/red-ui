use super::data::Graph;
use std::collections::BTreeMap;

pub(super) type Membership = BTreeMap<String, String>;

pub(super) fn detect(graph: &Graph, node_limit: usize, edge_limit: usize) -> Membership {
    let nodes: Vec<_> = graph.nodes.iter().take(node_limit).collect();
    let explicit = |value: &serde_json::Value| {
        value
            .get("community")
            .map(super::data::text)
            .or_else(|| {
                value
                    .get("properties")?
                    .get("community")
                    .map(super::data::text)
            })
            .filter(|name| !name.is_empty() && name != "null")
    };
    if nodes.iter().any(|(_, node)| explicit(&node.data).is_some()) {
        return nodes
            .into_iter()
            .filter_map(|(id, node)| Some((id.clone(), explicit(&node.data)?)))
            .collect();
    }
    let indices: BTreeMap<_, _> = nodes
        .iter()
        .enumerate()
        .map(|(index, (id, _))| (id.as_str(), index))
        .collect();
    let mut adjacency = vec![Vec::new(); nodes.len()];
    let mut degrees = vec![0.; nodes.len()];
    for edge in graph.edges.iter().take(edge_limit) {
        let (Some(&from), Some(&to)) = (
            indices.get(edge.from.as_str()),
            indices.get(edge.to.as_str()),
        ) else {
            continue;
        };
        if from == to {
            continue;
        }
        let weight = edge
            .data
            .get("weight")
            .and_then(|weight| weight.as_f64())
            .filter(|value| value.is_finite() && *value > 0.)
            .unwrap_or(1.);
        adjacency[from].push((to, weight));
        adjacency[to].push((from, weight));
        degrees[from] += weight;
        degrees[to] += weight;
    }
    let total: f64 = degrees.iter().sum();
    if total == 0. || !total.is_finite() {
        return BTreeMap::new();
    }

    // The local-moving step of weighted Louvain, with deterministic traversal.
    let mut cluster: Vec<_> = (0..nodes.len()).collect();
    let mut mass = degrees.clone();
    for _ in 0..32 {
        let mut changed = false;
        for (node, neighbors) in adjacency.iter().enumerate() {
            let current = cluster[node];
            let degree = degrees[node];
            if degree == 0. {
                continue;
            }
            let mut links = BTreeMap::<_, f64>::new();
            for &(neighbor, weight) in neighbors {
                *links.entry(cluster[neighbor]).or_default() += weight;
            }
            mass[current] -= degree;
            let gain = |candidate, weight: f64| weight - degree / total * mass[candidate];
            let mut best = current;
            let mut score = gain(current, links.get(&current).copied().unwrap_or_default());
            for (candidate, weight) in links {
                let next = gain(candidate, weight);
                if next > score + 1e-10 {
                    best = candidate;
                    score = next;
                }
            }
            changed |= best != current;
            cluster[node] = best;
            mass[best] += degree;
        }
        if !changed {
            break;
        }
    }
    let mut names = BTreeMap::new();
    nodes
        .into_iter()
        .zip(cluster)
        .filter_map(|((id, _), cluster)| {
            if mass[cluster] == 0. {
                return None;
            }
            let next = names.len() + 1;
            let name = names
                .entry(cluster)
                .or_insert_with(|| format!("Comunidade {next}"));
            Some((id.clone(), name.clone()))
        })
        .collect()
}
