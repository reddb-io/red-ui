//! Portable listing state. The host owns routing, persistence and data fetching.
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ListingDirection {
    Ascending,
    Descending,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ListingSort {
    pub key: String,
    pub direction: ListingDirection,
}

#[derive(Default, Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct Listing {
    pub search: String,
    pub filters: BTreeMap<String, Vec<String>>,
    pub minimum: u64,
    pub sort: Option<ListingSort>,
}

/// Each facet lists allowed option keys in display order.
#[derive(Default)]
pub struct ListingSchema {
    pub facets: Vec<(String, Vec<String>)>,
    pub sortable: Vec<String>,
    pub max: u64,
}

impl ListingSchema {
    pub fn normalize(&self, state: &Listing) -> Listing {
        let mut filters = BTreeMap::new();
        for (key, options) in &self.facets {
            if let Some(selected) = state.filters.get(key) {
                let values: Vec<_> = options
                    .iter()
                    .filter(|v| selected.contains(v))
                    .cloned()
                    .collect();
                if !values.is_empty() {
                    filters.insert(key.clone(), values);
                }
            }
        }
        Listing {
            search: state.search.chars().take(80).collect(),
            minimum: if state.minimum <= self.max {
                state.minimum
            } else {
                0
            },
            sort: state
                .sort
                .clone()
                .filter(|s| self.sortable.contains(&s.key)),
            filters,
        }
    }

    /// Accept a query with or without its initial question mark.
    pub fn read_query(&self, query: &str) -> Listing {
        let pairs: Vec<_> =
            form_urlencoded::parse(query.trim_start_matches('?').as_bytes()).collect();
        let first = |key: &str| {
            pairs
                .iter()
                .find(|(k, _)| k == key)
                .map(|(_, v)| v.as_ref())
                .unwrap_or("")
        };
        let sort = match first("dir") {
            "ascending" => Some(ListingDirection::Ascending),
            "descending" => Some(ListingDirection::Descending),
            _ => None,
        }
        .map(|direction| ListingSort {
            key: first("sort").into(),
            direction,
        });
        let mut state = Listing {
            search: first("q").into(),
            minimum: if first("min").bytes().all(|ch| ch.is_ascii_digit()) {
                first("min").parse().unwrap_or(0)
            } else {
                0
            },
            sort,
            ..Default::default()
        };
        for (key, value) in pairs {
            if let Some(facet) = key.strip_prefix("f.") {
                state
                    .filters
                    .entry(facet.into())
                    .or_default()
                    .push(value.into_owned());
            }
        }
        self.normalize(&state)
    }

    /// Return a query without a leading question mark, preserving unrelated pairs.
    pub fn write_query(&self, query: &str, state: &Listing) -> String {
        let state = self.normalize(state);
        let mut out = form_urlencoded::Serializer::new(String::new());
        for (key, value) in form_urlencoded::parse(query.trim_start_matches('?').as_bytes()) {
            if !matches!(key.as_ref(), "q" | "min" | "sort" | "dir")
                && !self
                    .facets
                    .iter()
                    .any(|(k, _)| key.strip_prefix("f.") == Some(k.as_str()))
            {
                out.append_pair(&key, &value);
            }
        }
        if !state.search.is_empty() {
            out.append_pair("q", &state.search);
        }
        for (k, _) in &self.facets {
            if let Some(values) = state.filters.get(k) {
                for value in values {
                    out.append_pair(&format!("f.{k}"), value);
                }
            }
        }
        if state.minimum > 0 {
            out.append_pair("min", &state.minimum.to_string());
        }
        if let Some(sort) = state.sort {
            out.append_pair("sort", &sort.key);
            out.append_pair(
                "dir",
                match sort.direction {
                    ListingDirection::Ascending => "ascending",
                    ListingDirection::Descending => "descending",
                },
            );
        }
        out.finish()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn portable_listing_roundtrip() {
        let schema = ListingSchema {
            facets: vec![("link".into(), vec!["wifi".into(), "wired".into()])],
            sortable: vec!["name".into()],
            max: 100,
        };
        let query = "tab=a&q=S%C3%A3o+Paulo&f.link=wired&f.link=wifi&f.link=wifi&f.link=bad&sort=name&dir=descending&min=101";
        let state = schema.read_query(query);
        assert_eq!(
            schema.write_query(query, &state),
            "tab=a&q=S%C3%A3o+Paulo&f.link=wifi&f.link=wired&sort=name&dir=descending"
        );
        let json = serde_json::to_value(&state).unwrap();
        assert_eq!(
            json,
            serde_json::json!({"search":"São Paulo","filters":{"link":["wifi","wired"]},"minimum":0,"sort":{"key":"name","direction":"descending"}})
        );
        assert_eq!(
            schema.normalize(&serde_json::from_value(json).unwrap()),
            state
        );
        assert_eq!(schema.write_query(query, &Listing::default()), "tab=a");
    }
}
