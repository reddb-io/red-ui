import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { warnDeprecated } from "@reddb-io/design-system/base";
import TreeView from "./TreeView.svelte-component.js";
import { buildXmlTree } from "./viewer-tree.js";
import { buildXmlTree as buildXmlTree2, dottedPath } from "./viewer-tree.js";
var root = $.from_html(`<div data-xml-tree=""><!></div>`);
function XmlTree($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "XML tree"), className = $.prop($$props, "class", 3, "");
  $.user_effect(() => {
    if ($$props.onExpanded) warnDeprecated("XmlTree", "onExpanded", "onexpandedchange");
    if ($$props.onPath) warnDeprecated("XmlTree", "onPath", "onselectedchange");
  });
  function reportExpanded(next) {
    $$props.onexpandedchange?.(next);
    $$props.onExpanded?.(next);
  }
  function reportSelected(path) {
    if (path === null) return;
    $$props.onselectedchange?.(path);
    $$props.onPath?.(path);
  }
  const nodes = $.derived(() => buildXmlTree($$props.value));
  var div = root();
  var node = $.child(div);
  TreeView(node, {
    get label() {
      return label();
    },
    get nodes() {
      return $.get(nodes);
    },
    get expanded() {
      return $$props.expanded;
    },
    onexpandedchange: reportExpanded,
    get selected() {
      return $$props.selected;
    },
    onselectedchange: reportSelected,
    renamable: false,
    reorderable: false
  });
  $.reset(div);
  $.template_effect(() => $.set_class(div, 1, $.clsx(className())));
  $.append($$anchor, div);
  $.pop();
}
export {
  buildXmlTree2 as buildXmlTree,
  XmlTree as default,
  dottedPath
};
