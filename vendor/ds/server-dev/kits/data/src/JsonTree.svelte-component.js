JsonTree[$.FILENAME] = "kits/data/src/JsonTree.svelte";
import * as $ from "svelte/internal/server";
import TreeView from "./TreeView.svelte-component.js";
import { buildJsonTree } from "./viewer-tree.js";
import { buildJsonTree as buildJsonTree2, dottedPath } from "./viewer-tree.js";
function JsonTree($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 57, 0);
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
      $.pop_element();
    },
    JsonTree
  );
}
JsonTree.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var JsonTree_default = JsonTree;
export {
  buildJsonTree2 as buildJsonTree,
  JsonTree_default as default,
  dottedPath
};
