use unicode_normalization::{UnicodeNormalization, char::is_combining_mark};

fn normalize(text: &str) -> String {
    text.nfd()
        .filter(|c| !is_combining_mark(*c))
        .collect::<String>()
        .to_lowercase()
}

/// A tokenized local query reusable for choices, commands and application lists.
pub struct CollectionQuery {
    terms: Vec<String>,
}

impl CollectionQuery {
    /// Whitespace separates terms. Each term must match one of the searchable fields.
    pub fn new(query: &str) -> Self {
        Self {
            terms: normalize(query)
                .split_whitespace()
                .map(str::to_owned)
                .collect(),
        }
    }

    /// Lower scores rank first. Equal scores retain the caller's order with a stable sort.
    pub fn score<'a>(&self, fields: impl IntoIterator<Item = &'a str>) -> Option<usize> {
        if self.terms.is_empty() {
            return Some(0);
        }
        let text = normalize(&fields.into_iter().collect::<Vec<_>>().join(" "));
        let mut edits = 0;
        for term in &self.terms {
            if text.contains(term) {
                continue;
            }
            let chars: Vec<char> = term.chars().collect();
            if chars.len() < 4
                || !text
                    .split(|c: char| !c.is_alphanumeric())
                    .any(|word| within_one_edit(&chars, &word.chars().collect::<Vec<_>>()))
            {
                return None;
            }
            edits += 1;
        }
        Some(edits)
    }
}

fn within_one_edit(a: &[char], b: &[char]) -> bool {
    if a.len().abs_diff(b.len()) > 1 {
        return false;
    }
    let i = a.iter().zip(b).take_while(|(x, y)| x == y).count();
    let (a, b) = (&a[i..], &b[i..]);
    match (a, b) {
        ([], []) => true,
        ([_, rest @ ..], _) if a.len() > b.len() => rest == b,
        (_, [_, rest @ ..]) if b.len() > a.len() => a == rest,
        ([x, y, rest @ ..], [v, w, tail @ ..]) if x == w && y == v => rest == tail,
        ([_, rest @ ..], [_, tail @ ..]) => rest == tail,
        _ => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scores_transpositions_and_all_terms_across_fields() {
        let fields = ["Conexões", "São Paulo", "database"];
        assert_eq!(CollectionQuery::new("CONEXO sao").score(fields), Some(0));
        for typo in ["paluo", "pauo", "paullo", "paula"] {
            assert_eq!(
                CollectionQuery::new(&format!("data {typo}")).score(fields),
                Some(1)
            );
        }
        for missing in ["san", "paxto", "sao absent"] {
            assert_eq!(CollectionQuery::new(missing).score(fields), None);
        }
    }
}
