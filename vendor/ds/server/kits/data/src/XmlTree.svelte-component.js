import * as $ from "svelte/internal/server";
import TreeView from "./TreeView.svelte-component.js";
import { buildXmlTree } from "./viewer-tree.js";
import { buildXmlTree as buildXmlTree2, dottedPath } from "./viewer-tree.js";
function XmlTree($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      value,
      label = "XML tree",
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
    const nodes = $.derived(() => buildXmlTree(value));
    $$renderer2.push(`<div data-xml-tree=""${$.attr_class($.clsx(className))}>`);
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
  buildXmlTree2 as buildXmlTree,
  XmlTree as default,
  dottedPath
};
