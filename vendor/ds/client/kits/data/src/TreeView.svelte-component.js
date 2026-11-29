import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { onDestroy, tick } from "svelte";
import { quietControl, warnDeprecated } from "@reddb-io/design-system/base";
import {
  flattenTree as flatten,
  findTreeNode as findNode,
  treeContains as contains,
  treeDropPosition
} from "./tree.js";
import { buildPathTree } from "./tree.js";
var root = $.from_html(`<span data-tree-drag-handle="" aria-hidden="true" class="cursor-grab text-ink-muted">\u22EE\u22EE</span>`);
var root_1 = $.from_html(`<input class="min-w-0 flex-1 rounded-sm border border-muted bg-background px-[var(--reddb-spatial-inset-sm)] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"/>`);
var root_2 = $.from_html(`<span class="flex shrink-0 items-center" data-tree-leading=""><!></span>`);
var root_3 = $.from_html(`<span class="flex shrink-0 items-center" data-tree-trailing=""><!></span>`);
var root_4 = $.from_html(`<button type="button" data-tree-rename-action="">Rename</button>`);
var root_5 = $.from_html(`<!> <span class="min-w-0 flex-1 truncate"> </span> <!> <!>`, 1);
var root_6 = $.from_html(`<li role="treeitem" class="cursor-default rounded-sm px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-sm)] hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-selected:bg-foreground/10 aria-selected:font-medium"><span class="flex min-w-0 items-center gap-[var(--reddb-spatial-gap-sm)]"><!> <span aria-hidden="true" class="inline-block w-[1em] shrink-0 text-ink-muted"> </span> <!></span></li>`);
var root_7 = $.from_html(`<ul role="tree" data-tree-view=""></ul>`);
function TreeView($$anchor, $$props) {
  $.push($$props, true);
  let renamable = $.prop($$props, "renamable", 3, true), reorderable = $.prop($$props, "reorderable", 3, true), className = $.prop($$props, "class", 3, "");
  let tree;
  let localExpanded = $.state($.proxy([]));
  let localSelected = $.state(null);
  let activeId = $.state(null);
  let renamingId = $.state(null);
  let renameDraft = $.state("");
  let renameEditor = $.state(void 0);
  let draggedId = null;
  let typeahead = "";
  let typeaheadTimer;
  const activeExpanded = $.derived(() => $$props.expanded ?? $.get(localExpanded));
  const activeSelected = $.derived(() => $$props.selected === void 0 ? $.get(localSelected) : $$props.selected);
  const expandedIds = $.derived(() => new Set($.get(activeExpanded)));
  const visible = $.derived(() => flatten($$props.nodes, $.get(expandedIds)));
  $.user_effect(() => {
    if (!$.get(visible).some((entry) => entry.node.id === $.get(activeId))) {
      $.set(activeId, $.get(visible)[0]?.node.id ?? null, true);
    }
  });
  $.user_effect(() => {
    if ($$props.onExpanded) warnDeprecated("TreeView", "onExpanded", "onexpandedchange");
    if ($$props.onSelected) warnDeprecated("TreeView", "onSelected", "onselectedchange");
    if ($$props.onRename) warnDeprecated("TreeView", "onRename", "onrename");
    if ($$props.onReorder) warnDeprecated("TreeView", "onReorder", "onreorder");
  });
  onDestroy(() => {
    if (typeaheadTimer) clearTimeout(typeaheadTimer);
  });
  function updateExpanded(next) {
    if ($$props.expanded === void 0) $.set(localExpanded, next, true);
    $$props.onexpandedchange?.(next);
    $$props.onExpanded?.(next);
  }
  function setExpanded(id, open) {
    const next = open ? [
      ...$.get(activeExpanded).filter((candidate) => candidate !== id),
      id
    ] : $.get(activeExpanded).filter((candidate) => candidate !== id);
    updateExpanded(next);
  }
  function select(id) {
    if ($$props.selected === void 0) $.set(localSelected, id, true);
    $$props.onselectedchange?.(id);
    $$props.onSelected?.(id);
  }
  function canRename(node) {
    if (!$$props.onrename && !$$props.onRename) return false;
    return typeof renamable() === "function" ? renamable()(node) : renamable();
  }
  function beginRename(node) {
    if (!canRename(node)) return;
    $.set(activeId, node.id, true);
    $.set(renamingId, node.id, true);
    $.set(renameDraft, node.label, true);
    void tick().then(() => {
      $.get(renameEditor)?.focus();
      $.get(renameEditor)?.select();
    });
  }
  function finishRename(node, commit) {
    if ($.get(renamingId) !== node.id) return;
    const next = $.get(renameDraft).trim();
    $.set(renamingId, null);
    if (commit && next.length > 0 && next !== node.label) {
      $$props.onrename?.(node, next);
      $$props.onRename?.(node, next);
    }
    void tick().then(() => focus(node.id));
  }
  function handleRenameKeydown(event, node) {
    if (event.key === "Enter") {
      event.preventDefault();
      finishRename(node, true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      finishRename(node, false);
    }
  }
  function canReorder(node) {
    if (!$$props.onreorder && !$$props.onReorder) return false;
    return typeof reorderable() === "function" ? reorderable()(node) : reorderable();
  }
  function dragSource(event) {
    return draggedId || event.dataTransfer?.getData("text/plain") || null;
  }
  function canDrop(sourceId, target) {
    if (!sourceId || sourceId === target.id || !canReorder(target)) return false;
    const source = findNode($$props.nodes, sourceId);
    return Boolean(source && !contains(source, target.id));
  }
  function handleDragStart(event, node) {
    if (!canReorder(node)) return;
    draggedId = node.id;
    event.dataTransfer?.setData("text/plain", node.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
  }
  function handleDragOver(event, node) {
    if (!canDrop(dragSource(event), node)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  }
  function dropPosition(event, node) {
    const bounds = event.currentTarget instanceof HTMLElement ? event.currentTarget.getBoundingClientRect() : { top: 0, height: 0 };
    const offset = event.clientY - bounds.top;
    return treeDropPosition(node, offset, bounds.height);
  }
  function handleDrop(event, node) {
    const sourceId = dragSource(event);
    if (!canDrop(sourceId, node)) return;
    event.preventDefault();
    const move2 = {
      sourceId,
      targetId: node.id,
      position: dropPosition(event, node)
    };
    $$props.onreorder?.(move2);
    $$props.onReorder?.(move2);
    draggedId = null;
  }
  function focus(id) {
    $.set(activeId, id, true);
    for (const item of tree?.querySelectorAll("[data-tree-id]") ?? []) {
      if (item.dataset.treeId === id) {
        item.focus();
        break;
      }
    }
  }
  function move(entry, offset) {
    const index = $.get(visible).indexOf(entry);
    const destination = $.get(visible)[Math.min($.get(visible).length - 1, Math.max(0, index + offset))];
    if (destination) focus(destination.node.id);
  }
  function searchByLabel(key, entry) {
    if (typeaheadTimer) clearTimeout(typeaheadTimer);
    typeahead += key.toLocaleLowerCase();
    typeaheadTimer = setTimeout(() => typeahead = "", 500);
    const start = $.get(visible).indexOf(entry) + 1;
    const candidates = [
      ...$.get(visible).slice(start),
      ...$.get(visible).slice(0, start)
    ];
    const match = candidates.find((candidate) => candidate.node.label.toLocaleLowerCase().startsWith(typeahead));
    if (match) focus(match.node.id);
  }
  function handleKeydown(event, entry) {
    if (event.target !== event.currentTarget) return;
    const { node, parentId } = entry;
    const hasChildren = node.children.length > 0;
    const isExpanded = $.get(expandedIds).has(node.id);
    if (event.key === "ArrowDown") move(entry, 1);
    else if (event.key === "ArrowUp") move(entry, -1);
    else if (event.key === "Home") focus($.get(visible)[0].node.id);
    else if (event.key === "End") focus($.get(visible)[$.get(visible).length - 1].node.id);
    else if (event.key === "ArrowRight") {
      if (hasChildren && !isExpanded) setExpanded(node.id, true);
      else if (hasChildren) focus(node.children[0].id);
      else return;
    } else if (event.key === "ArrowLeft") {
      if (hasChildren && isExpanded) setExpanded(node.id, false);
      else if (parentId) focus(parentId);
      else return;
    } else if (event.key === "Enter" || event.key === " ") {
      select(node.id);
    } else if (event.key === "F2" && canRename(node)) {
      beginRename(node);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey && event.key !== " ") {
      searchByLabel(event.key, entry);
    } else return;
    event.preventDefault();
  }
  var ul = root_7();
  $.each(ul, 21, () => $.get(visible), (entry) => entry.node.id, ($$anchor2, entry) => {
    var li = root_6();
    let styles;
    var span = $.child(li);
    var node_1 = $.child(span);
    {
      var consequent = ($$anchor3) => {
        var span_1 = root();
        $.template_effect(() => $.set_attribute(span_1, "title", `Drag ${$.get(entry).node.label} to reorder`));
        $.append($$anchor3, span_1);
      };
      var d = $.derived(() => canReorder($.get(entry).node));
      $.if(node_1, ($$render) => {
        if ($.get(d)) $$render(consequent);
      });
    }
    var span_2 = $.sibling(node_1, 2);
    var text = $.only_child(span_2, true);
    var node_2 = $.sibling(span_2, 2);
    {
      var consequent_1 = ($$anchor3) => {
        var input = root_1();
        $.remove_input_defaults(input);
        $.bind_this(input, ($$value) => $.set(renameEditor, $$value), () => $.get(renameEditor));
        $.template_effect(() => {
          $.set_attribute(input, "data-tree-rename", $.get(entry).node.id);
          $.set_attribute(input, "aria-label", `Edit name for ${$.get(entry).node.label}`);
          $.set_value(input, $.get(renameDraft));
        });
        $.delegated("click", input, (event) => event.stopPropagation());
        $.delegated("input", input, (event) => $.set(renameDraft, event.currentTarget.value, true));
        $.delegated("keydown", input, (event) => handleRenameKeydown(event, $.get(entry).node));
        $.event("blur", input, () => finishRename($.get(entry).node, true));
        $.append($$anchor3, input);
      };
      var alternate = ($$anchor3) => {
        var fragment = root_5();
        var node_3 = $.first_child(fragment);
        {
          var consequent_2 = ($$anchor4) => {
            var span_3 = root_2();
            var node_4 = $.child(span_3);
            $.snippet(node_4, () => $$props.leading, () => $.get(entry).node);
            $.reset(span_3);
            $.append($$anchor4, span_3);
          };
          $.if(node_3, ($$render) => {
            if ($$props.leading) $$render(consequent_2);
          });
        }
        var span_4 = $.sibling(node_3, 2);
        var text_1 = $.only_child(span_4, true);
        var node_5 = $.sibling(span_4, 2);
        {
          var consequent_3 = ($$anchor4) => {
            var span_5 = root_3();
            var node_6 = $.child(span_5);
            $.snippet(node_6, () => $$props.trailing, () => $.get(entry).node);
            $.reset(span_5);
            $.append($$anchor4, span_5);
          };
          $.if(node_5, ($$render) => {
            if ($$props.trailing) $$render(consequent_3);
          });
        }
        var node_7 = $.sibling(node_5, 2);
        {
          var consequent_4 = ($$anchor4) => {
            var button = root_4();
            $.template_effect(
              ($0) => {
                $.set_attribute(button, "aria-label", `Rename ${$.get(entry).node.label}`);
                $.set_class(button, 1, $0);
              },
              [
                () => $.clsx(quietControl({ class: "rounded-sm px-[var(--reddb-spatial-gap-sm)]" }))
              ]
            );
            $.delegated("click", button, (event) => {
              event.stopPropagation();
              beginRename($.get(entry).node);
            });
            $.append($$anchor4, button);
          };
          var d_1 = $.derived(() => canRename($.get(entry).node));
          $.if(node_7, ($$render) => {
            if ($.get(d_1)) $$render(consequent_4);
          });
        }
        $.template_effect(() => $.set_text(text_1, $.get(entry).node.label));
        $.append($$anchor3, fragment);
      };
      $.if(node_2, ($$render) => {
        if ($.get(renamingId) === $.get(entry).node.id) $$render(consequent_1);
        else $$render(alternate, -1);
      });
    }
    $.reset(span);
    $.reset(li);
    $.template_effect(
      ($0, $1, $2, $3) => {
        $.set_attribute(li, "aria-expanded", $0);
        $.set_attribute(li, "aria-selected", $.get(activeSelected) === $.get(entry).node.id);
        $.set_attribute(li, "aria-level", $.get(entry).level);
        $.set_attribute(li, "aria-posinset", $.get(entry).position);
        $.set_attribute(li, "aria-setsize", $.get(entry).setSize);
        $.set_attribute(li, "tabindex", $.get(activeId) === $.get(entry).node.id ? 0 : -1);
        $.set_attribute(li, "data-tree-id", $.get(entry).node.id);
        $.set_attribute(li, "data-tree-reorderable", $1);
        $.set_attribute(li, "draggable", $2);
        styles = $.set_style(li, "", styles, {
          "padding-inline-start": `calc(var(--reddb-spatial-inset-sm) + ${$.get(entry).level - 1} * var(--reddb-spatial-inset-md))`
        });
        $.set_text(text, $3);
      },
      [
        () => $.get(entry).node.children.length > 0 ? $.get(expandedIds).has($.get(entry).node.id) : void 0,
        () => canReorder($.get(entry).node) ? "" : void 0,
        () => canReorder($.get(entry).node),
        () => $.get(entry).node.children.length > 0 ? $.get(expandedIds).has($.get(entry).node.id) ? "\u25BE" : "\u25B8" : ""
      ]
    );
    $.delegated("click", li, (event) => {
      $.set(activeId, $.get(entry).node.id, true);
      select($.get(entry).node.id);
      event.currentTarget.focus();
    });
    $.delegated("keydown", li, (event) => handleKeydown(event, $.get(entry)));
    $.event("dragstart", li, (event) => handleDragStart(event, $.get(entry).node));
    $.event("dragover", li, (event) => handleDragOver(event, $.get(entry).node));
    $.event("drop", li, (event) => handleDrop(event, $.get(entry).node));
    $.event("dragend", li, () => draggedId = null);
    $.append($$anchor2, li);
  });
  $.reset(ul);
  $.bind_this(ul, ($$value) => tree = $$value, () => tree);
  $.template_effect(
    ($0) => {
      $.set_attribute(ul, "aria-label", $$props.label);
      $.set_class(ul, 1, $0);
    },
    [
      () => $.clsx(`m-0 grid list-none gap-[var(--reddb-spatial-gap-sm)] p-0 text-sm text-foreground ${className()}`.trim())
    ]
  );
  $.append($$anchor, ul);
  $.pop();
}
$.delegate(["click", "keydown", "input"]);
export {
  buildPathTree,
  TreeView as default
};
