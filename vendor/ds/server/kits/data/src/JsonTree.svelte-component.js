import * as $ from "svelte/internal/server";
import TreeView from "./TreeView.svelte-component.js";
import { buildJsonTree } from "./viewer-tree.js";
import { buildJsonTree as buildJsonTree2, dottedPath } from "./viewer-tree.js";
function JsonTree($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      value,
      label = "JSON tree",
      expanded,
      onexpandedchange,
      onExpanded,
      selected,
      onselectedchange,
      onPath,
      class: className = ""
    } = $$props;
    function reportExpanded(next) {
      onexpandedchange?.(next);
      onExpanded?.(next);
    }
    function reportSelected(path) {
      if (path === null) return;
      onselectedchange?.(path);
      onPath?.(path);
    }
    const nodes = $.derived(() => buildJsonTree(value));
    $$renderer2.push(`<div data-json-tree=""${$.attr_class($.clsx(className))}>`);
    TreeView($$renderer2, {
      label,
      nodes: nodes(),
      expanded,
      onexpandedchange: reportExpanded,
      selected,
      onselectedchange: reportSelected,
      renamable: false,
      reorderable: false
    });
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  buildJsonTree2 as buildJsonTree,
  JsonTree as default,
  dottedPath
};
