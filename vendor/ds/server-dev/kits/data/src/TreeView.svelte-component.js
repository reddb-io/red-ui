TreeView[$.FILENAME] = "kits/data/src/TreeView.svelte";
import * as $ from "svelte/internal/server";
import { onDestroy, tick } from "svelte";
import { quietControl } from "@reddb-io/design-system/base";
import {
  flattenTree as flatten,
  findTreeNode as findNode,
  treeContains as contains,
  treeDropPosition
} from "./tree.js";
import { buildPathTree } from "./tree.js";
function TreeView($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        nodes,
        expanded: controlledExpanded,
        onexpandedchange,
        onExpanded,
        selected: controlledSelected,
        onselectedchange,
        onSelected,
        renamable = true,
        onrename,
        onRename,
        reorderable = true,
        onreorder,
        onReorder,
        leading,
        trailing,
        class: className = ""
      } = $$props;
      let tree;
      let localExpanded = [];
      let localSelected = null;
      let activeId = null;
      let renamingId = null;
      let renameDraft = "";
      let renameEditor = void 0;
      let draggedId = null;
      let typeahead = "";
      let typeaheadTimer;
      const activeExpanded = $.derived(() => controlledExpanded ?? localExpanded);
      const activeSelected = $.derived(() => controlledSelected === void 0 ? localSelected : controlledSelected);
      const expandedIds = $.derived(() => new Set(activeExpanded()));
      const visible = $.derived(() => flatten(nodes, expandedIds()));
      onDestroy(() => {
        if (typeaheadTimer) clearTimeout(typeaheadTimer);
      });
      function updateExpanded(next) {
        if (controlledExpanded === void 0) localExpanded = next;
        onexpandedchange?.(next);
        onExpanded?.(next);
      }
      function setExpanded(id, open) {
        const next = open ? [
          ...activeExpanded().filter((candidate) => candidate !== id),
          id
        ] : activeExpanded().filter((candidate) => candidate !== id);
        updateExpanded(next);
      }
      function select(id) {
        if (controlledSelected === void 0) localSelected = id;
        onselectedchange?.(id);
        onSelected?.(id);
      }
      function canRename(node) {
        if (!onrename && !onRename) return false;
        return typeof renamable === "function" ? renamable(node) : renamable;
      }
      function beginRename(node) {
        if (!canRename(node)) return;
        activeId = node.id;
        renamingId = node.id;
        renameDraft = node.label;
        void tick().then(() => {
          renameEditor?.focus();
          renameEditor?.select();
        });
      }
      function finishRename(node, commit) {
        if (renamingId !== node.id) return;
        const next = renameDraft.trim();
        renamingId = null;
        if (commit && next.length > 0 && next !== node.label) {
          onrename?.(node, next);
          onRename?.(node, next);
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
        if (!onreorder && !onReorder) return false;
        return typeof reorderable === "function" ? reorderable(node) : reorderable;
      }
      function dragSource(event) {
        return draggedId || event.dataTransfer?.getData("text/plain") || null;
      }
      function canDrop(sourceId, target) {
        if (!sourceId || sourceId === target.id || !canReorder(target)) return false;
        const source = findNode(nodes, sourceId);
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
        onreorder?.(move2);
        onReorder?.(move2);
        draggedId = null;
      }
      function focus(id) {
        activeId = id;
        for (const item of tree?.querySelectorAll("[data-tree-id]") ?? []) {
          if (item.dataset.treeId === id) {
            item.focus();
            break;
          }
        }
      }
      function move(entry, offset) {
        const index = visible().indexOf(entry);
        const destination = visible()[Math.min(visible().length - 1, Math.max(0, index + offset))];
        if (destination) focus(destination.node.id);
      }
      function searchByLabel(key, entry) {
        if (typeaheadTimer) clearTimeout(typeaheadTimer);
        typeahead += key.toLocaleLowerCase();
        typeaheadTimer = setTimeout(() => typeahead = "", 500);
        const start = visible().indexOf(entry) + 1;
        const candidates = [...visible().slice(start), ...visible().slice(0, start)];
        const match = candidates.find((candidate) => candidate.node.label.toLocaleLowerCase().startsWith(typeahead));
        if (match) focus(match.node.id);
      }
      function handleKeydown(event, entry) {
        if (event.target !== event.currentTarget) return;
        const { node, parentId } = entry;
        const hasChildren = node.children.length > 0;
        const isExpanded = expandedIds().has(node.id);
        if (event.key === "ArrowDown") move(entry, 1);
        else if (event.key === "ArrowUp") move(entry, -1);
        else if (event.key === "Home") focus(visible()[0].node.id);
        else if (event.key === "End") focus(visible()[visible().length - 1].node.id);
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
      $$renderer2.push(`<ul role="tree"${$.attr("aria-label", label)} data-tree-view=""${$.attr_class($.clsx(`m-0 grid list-none gap-[var(--reddb-spatial-gap-sm)] p-0 text-sm text-foreground ${className}`.trim()))}>`);
      $.push_element($$renderer2, "ul", 268, 0);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(visible());
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let entry = each_array[$$index];
        $$renderer2.push(`<li role="treeitem"${$.attr("aria-expanded", entry.node.children.length > 0 ? expandedIds().has(entry.node.id) : void 0)}${$.attr("aria-selected", activeSelected() === entry.node.id)}${$.attr("aria-level", entry.level)}${$.attr("aria-posinset", entry.position)}${$.attr("aria-setsize", entry.setSize)}${$.attr("tabindex", activeId === entry.node.id ? 0 : -1)}${$.attr("data-tree-id", entry.node.id)}${$.attr("data-tree-reorderable", canReorder(entry.node) ? "" : void 0)}${$.attr("draggable", canReorder(entry.node))} class="cursor-default rounded-sm px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-gap-sm)] hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-selected:bg-foreground/10 aria-selected:font-medium"${$.attr_style("", {
          "padding-inline-start": `calc(var(--reddb-spatial-inset-sm) + ${entry.level - 1} * var(--reddb-spatial-inset-md))`
        })}>`);
        $.push_element($$renderer2, "li", 276, 4);
        $$renderer2.push(`<span class="flex min-w-0 items-center gap-[var(--reddb-spatial-gap-sm)]">`);
        $.push_element($$renderer2, "span", 300, 6);
        if (canReorder(entry.node)) {
          $$renderer2.push(`<!--[0--><span data-tree-drag-handle="" aria-hidden="true"${$.attr("title", `Drag ${entry.node.label} to reorder`)} class="cursor-grab text-ink-muted">`);
          $.push_element($$renderer2, "span", 302, 10);
          $$renderer2.push(`\u22EE\u22EE</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <span aria-hidden="true" class="inline-block w-[1em] shrink-0 text-ink-muted">`);
        $.push_element($$renderer2, "span", 309, 8);
        $$renderer2.push(`${$.escape(entry.node.children.length > 0 ? expandedIds().has(entry.node.id) ? "\u25BE" : "\u25B8" : "")}</span>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (renamingId === entry.node.id) {
          $$renderer2.push(`<!--[0--><input${$.attr("data-tree-rename", entry.node.id)}${$.attr("aria-label", `Edit name for ${entry.node.label}`)}${$.attr("value", renameDraft)} class="min-w-0 flex-1 rounded-sm border border-muted bg-background px-[var(--reddb-spatial-inset-sm)] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"/>`);
          $.push_element($$renderer2, "input", 313, 10);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
          if (leading) {
            $$renderer2.push(`<!--[0--><span class="flex shrink-0 items-center" data-tree-leading="">`);
            $.push_element($$renderer2, "span", 326, 12);
            leading($$renderer2, entry.node);
            $$renderer2.push(`<!----></span>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> <span class="min-w-0 flex-1 truncate">`);
          $.push_element($$renderer2, "span", 328, 10);
          $$renderer2.push(`${$.escape(entry.node.label)}</span>`);
          $.pop_element();
          $$renderer2.push(` `);
          if (trailing) {
            $$renderer2.push(`<!--[0--><span class="flex shrink-0 items-center" data-tree-trailing="">`);
            $.push_element($$renderer2, "span", 330, 12);
            trailing($$renderer2, entry.node);
            $$renderer2.push(`<!----></span>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (canRename(entry.node)) {
            $$renderer2.push(`<!--[0--><button type="button"${$.attr("aria-label", `Rename ${entry.node.label}`)} data-tree-rename-action=""${$.attr_class($.clsx(quietControl({ class: "rounded-sm px-[var(--reddb-spatial-gap-sm)]" })))}>`);
            $.push_element($$renderer2, "button", 333, 12);
            $$renderer2.push(`Rename</button>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></span>`);
        $.pop_element();
        $$renderer2.push(`</li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
    },
    TreeView
  );
}
TreeView.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TreeView_default = TreeView;
export {
  buildPathTree,
  TreeView_default as default
};
