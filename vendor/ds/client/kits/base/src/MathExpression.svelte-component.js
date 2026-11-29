import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { mathExpression } from "./math-expression.variants.js";
function MathExpression($$anchor, $$props) {
  $.push($$props, true);
  const display = $.prop($$props, "display", 3, "inline"), label = $.prop($$props, "label", 3, "Mathematical expression");
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, () => display() === "block" ? "div" : "span", false, ($$element, $$anchor2) => {
    $.attribute_effect(
      $$element,
      ($0) => ({
        "data-math-expression": true,
        role: display() === "block" ? "region" : void 0,
        "aria-label": display() === "block" ? label() : void 0,
        tabindex: display() === "block" ? 0 : void 0,
        class: $0
      }),
      [
        () => mathExpression({ display: display(), class: $$props.class })
      ]
    );
    var fragment_1 = $.comment();
    var node_1 = $.first_child(fragment_1);
    $.snippet(node_1, () => $$props.children ?? $.noop);
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  MathExpression as default
};
