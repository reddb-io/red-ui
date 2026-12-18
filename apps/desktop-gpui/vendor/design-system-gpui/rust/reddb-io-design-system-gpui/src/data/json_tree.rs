use super::{TreeNode, TreeView};
use crate::{Appearance, TextRole};
use gpui_kit::{
    App, AppContext, Context, ElementId, Entity, InteractiveElement, IntoElement, ParentElement,
    Role, SharedString, StatefulInteractiveElement, Styled, Subscription, TestSupportExt, Window,
    div,
};
use serde_json::Value;
use std::{error::Error, fmt, sync::Arc};

const MAX_DEPTH: usize = 128;
const MAX_NODES: usize = 10_000;
const PREVIEW_CHARS: usize = 160;

#[derive(Debug, PartialEq, Eq)]
pub enum JsonTreeError {
    DepthLimit,
    NodeLimit,
}

impl fmt::Display for JsonTreeError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::DepthLimit => write!(f, "JSON tree exceeds {MAX_DEPTH} levels"),
            Self::NodeLimit => write!(f, "JSON tree exceeds {MAX_NODES} nodes"),
        }
    }
}

impl Error for JsonTreeError {}

/// A read-only JSON inspector built on the shared keyboard TreeView.
pub struct JsonTree {
    id: ElementId,
    appearance: Appearance,
    tree: Entity<TreeView>,
    pointers: Vec<SharedString>,
    _observer: Subscription,
}

impl JsonTree {
    pub fn create(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        appearance: Appearance,
        value: &Value,
        cx: &mut App,
    ) -> Result<Entity<Self>, JsonTreeError> {
        let mut pointers = Vec::new();
        let root = build_node("$".into(), String::new(), value, 0, &mut pointers)?;
        let id = id.into();
        let tree_id = ElementId::NamedChild(Arc::new(id.clone()), "nodes".into());
        Ok(cx.new(|cx| {
            let tree = cx.new(|cx| {
                TreeView::new(tree_id, label, "", appearance.clone(), vec![root], cx)
                    .initially_expand([0])
            });
            let observer = cx.observe(&tree, |_, _, cx| cx.notify());
            Self {
                id,
                appearance,
                tree,
                pointers,
                _observer: observer,
            }
        }))
    }

    /// The selected JSON Pointer. The root is the empty pointer.
    pub fn selected_pointer(&self, cx: &App) -> Option<&str> {
        Some(self.pointers.get(self.tree.read(cx).selected()?)?.as_str())
    }
}

impl gpui_kit::Render for JsonTree {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let a = &self.appearance;
        let pointer = self
            .selected_pointer(cx)
            .filter(|path| !path.is_empty())
            .unwrap_or("$");
        div()
            .id(self.id.clone())
            .size_full()
            .min_h_0()
            .flex()
            .flex_col()
            .child(
                div()
                    .flex_1()
                    .min_h_0()
                    .overflow_hidden()
                    .child(self.tree.clone()),
            )
            .child(
                div()
                    .id("json-pointer")
                    .test_support()
                    .role(Role::Status)
                    .aria_label(pointer.to_owned())
                    .flex_none()
                    .border_t_1()
                    .border_color(a.palette().border.gpui())
                    .p(a.spatial().gap_md())
                    .child(
                        a.text(TextRole::Caption)
                            .font_family(a.mono_family())
                            .truncate()
                            .child(pointer.to_owned()),
                    ),
            )
    }
}

fn build_node(
    label: SharedString,
    pointer: String,
    value: &Value,
    depth: usize,
    pointers: &mut Vec<SharedString>,
) -> Result<TreeNode, JsonTreeError> {
    if depth > MAX_DEPTH {
        return Err(JsonTreeError::DepthLimit);
    }
    let id = pointers.len();
    if id >= MAX_NODES {
        return Err(JsonTreeError::NodeLimit);
    }
    pointers.push(pointer.clone().into());
    let node = TreeNode::new(id, label);
    Ok(match value {
        Value::Object(entries) => {
            let children = entries
                .iter()
                .map(|(key, value)| {
                    let key_pointer = key.replace('~', "~0").replace('/', "~1");
                    build_node(
                        key.clone().into(),
                        format!("{pointer}/{key_pointer}"),
                        value,
                        depth + 1,
                        pointers,
                    )
                })
                .collect::<Result<Vec<_>, _>>()?;
            node.detail(format!("{{{}}}", entries.len()))
                .children(children)
        }
        Value::Array(entries) => {
            let children = entries
                .iter()
                .enumerate()
                .map(|(index, value)| {
                    build_node(
                        index.to_string().into(),
                        format!("{pointer}/{index}"),
                        value,
                        depth + 1,
                        pointers,
                    )
                })
                .collect::<Result<Vec<_>, _>>()?;
            node.detail(format!("[{}]", entries.len()))
                .children(children)
        }
        Value::String(text) => {
            let mut chars = text.chars();
            let preview: String = chars.by_ref().take(PREVIEW_CHARS).collect();
            let mut display = Value::String(preview).to_string();
            if chars.next().is_some() {
                display.insert(display.len() - 1, '…');
            }
            node.detail(display)
        }
        _ => node.detail(value.to_string()),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pointer_escapes_object_keys_and_retains_array_indices() {
        let value = serde_json::json!({ "a/~.b": [true, null] });
        let mut pointers = Vec::new();
        let root = build_node("$".into(), String::new(), &value, 0, &mut pointers).unwrap();
        assert_eq!(root.children[0].children[1].detail.as_deref(), Some("null"));
        assert_eq!(
            pointers
                .iter()
                .map(SharedString::as_str)
                .collect::<Vec<_>>(),
            ["", "/a~1~0.b", "/a~1~0.b/0", "/a~1~0.b/1"]
        );
    }
}
