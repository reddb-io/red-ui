import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { focusSkipTarget } from "./core/skip-link.js";
import { skipLink } from "./skip-link.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "href",
  "onclick",
  "class",
  "children"
]);
var root = $.from_html(`<a><!></a>`);
function SkipLink($$anchor, $$props) {
  $.push($$props, true);
  const href = $.prop($$props, "href", 3, "#main-content"), rest = $.rest_props($$props, rest_excludes);
  const handleClick = (event) => {
    $$props.onclick?.(event);
    focusSkipTarget(event, href(), event.currentTarget.ownerDocument);
  };
  var a = root();
  $.attribute_effect(
    a,
    ($0) => ({
      ...rest,
      href: href(),
      "data-skip-link": true,
      class: $0,
      onclick: handleClick
    }),
    [() => skipLink({ class: $$props.class })]
  );
  var node = $.child(a);
  {
    var consequent = ($$anchor2) => {
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      $.snippet(node_1, () => $$props.children);
      $.append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      var text = $.text("Skip to main content");
      $.append($$anchor2, text);
    };
    $.if(node, ($$render) => {
      if ($$props.children) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(a);
  $.append($$anchor, a);
  $.pop();
}
export {
  SkipLink as default
};
