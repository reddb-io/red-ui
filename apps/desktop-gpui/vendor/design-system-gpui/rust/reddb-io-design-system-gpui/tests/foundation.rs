//! Two rules of the native foundation, read from the source itself: a text size
//! never travels without its line height, and spatial roles have one name.

use std::{fs, path::Path};

/// Every component source with its path. The files that define the foundation are left out.
fn components() -> Vec<(String, String)> {
    fn walk(dir: &Path, out: &mut Vec<(String, String)>) {
        for entry in fs::read_dir(dir).unwrap() {
            let path = entry.unwrap().path();
            if path.is_dir() {
                walk(&path, out);
            } else if path.extension().is_some_and(|extension| extension == "rs") {
                out.push((
                    path.display().to_string(),
                    fs::read_to_string(&path).unwrap(),
                ));
            }
        }
    }
    let src = Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
    let mut out = Vec::new();
    walk(&src, &mut out);
    out.retain(|(path, _)| {
        let path = Path::new(path).strip_prefix(&src).unwrap();
        path != Path::new("lib.rs") && path != Path::new("tokens.rs")
    });
    assert!(out.len() > 50, "the component sources were found");
    out
}

#[test]
fn a_text_size_never_travels_without_its_line_height() {
    let mut bare = Vec::new();
    for (path, source) in components() {
        let lines: Vec<&str> = source.lines().map(str::trim).collect();
        for (index, line) in lines.iter().enumerate() {
            // `a.text_size(role)` reads a size; `.text_size(size)` on an element sets one.
            let sets = line.starts_with(".text_size(");
            let paired = lines
                .get(index + 1)
                .is_some_and(|next| next.starts_with(".line_height("));
            if sets && !paired {
                bare.push(format!("{path}:{} {line}", index + 1));
            }
        }
    }
    assert!(
        bare.is_empty(),
        "use .type_role(appearance, role):\n{}",
        bare.join("\n")
    );
}

#[test]
fn a_component_weighs_text_from_the_three_weights_of_the_scale() {
    let mut outside = Vec::new();
    for (path, source) in components() {
        for (index, line) in source.lines().enumerate() {
            let names = [
                "THIN",
                "EXTRA_LIGHT",
                "LIGHT",
                "SEMIBOLD",
                "EXTRA_BOLD",
                "BLACK",
            ];
            if names
                .iter()
                .any(|name| line.contains(&format!("FontWeight::{name}")))
            {
                outside.push(format!("{path}:{} {}", index + 1, line.trim()));
            }
        }
    }
    assert!(
        outside.is_empty(),
        "the scale has NORMAL, MEDIUM and BOLD:\n{}",
        outside.join("\n")
    );
}

#[test]
fn spatial_roles_have_one_name() {
    let old: Vec<String> = components()
        .into_iter()
        .filter(|(_, source)| source.contains(".spacing()"))
        .map(|(path, _)| path)
        .collect();
    assert!(old.is_empty(), "use .spatial():\n{}", old.join("\n"));
}
