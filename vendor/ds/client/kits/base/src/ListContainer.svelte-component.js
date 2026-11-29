import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Card from "./Card.svelte-component.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "variant",
  "padding",
  "title",
  "description",
  "header",
  "footer",
  "class",
  "children"
]);
function ListContainer($$anchor, $$props) {
  let variant = $.prop($$props, "variant", 3, "outline"), padding = $.prop($$props, "padding", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  Card($$anchor, $.spread_props(() => rest, {
    "data-list-container": true,
    get variant() {
      return variant();
    },
    get padding() {
      return padding();
    },
    get title() {
      return $$props.title;
    },
    get description() {
      return $$props.description;
    },
    get header() {
      return $$props.header;
    },
    get footer() {
      return $$props.footer;
    },
    get class() {
      return $$props.class;
    },
    children: ($$anchor2, $$slotProps) => {
      var fragment_1 = $.comment();
      var node = $.first_child(fragment_1);
      $.snippet(node, () => $$props.children ?? $.noop);
      $.append($$anchor2, fragment_1);
    },
    $$slots: { default: true }
  }));
}
export {
  ListContainer as default
};
