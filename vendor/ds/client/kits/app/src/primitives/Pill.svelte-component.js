import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { quietControl, warnDeprecated } from "@reddb-io/design-system/base";
import { pill, pillDismiss } from "./pill.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "tone",
  "variant",
  "size",
  "ondismiss",
  "onDismiss",
  "dismissLabel",
  "class",
  "children"
]);
var root = $.from_html(`<button type="button" data-pill-dismiss=""><span aria-hidden="true">&times;</span></button>`);
var root_1 = $.from_html(`<span><!> <!></span>`);
function Pill($$anchor, $$props) {
  $.push($$props, true);
  const tone = $.prop($$props, "tone", 3, "neutral"), variant = $.prop($$props, "variant", 3, "tinted"), size = $.prop($$props, "size", 3, "md"), dismissLabel = $.prop($$props, "dismissLabel", 3, "Remove"), rest = $.rest_props($$props, rest_excludes);
  const dismiss = $.derived(() => $$props.ondismiss ?? $$props.onDismiss);
  $.user_effect(() => {
    if ($$props.onDismiss) warnDeprecated("Pill", "onDismiss", "ondismiss");
    if (variant() === "neutral") warnDeprecated("Pill", 'variant="neutral"', 'variant="tinted" (the default)');
    if (variant() === "primary") {
      warnDeprecated("Pill", 'variant="primary"', 'a tone with variant="filled"; the accent fill is not a meaning');
    }
  });
  var span = root_1();
  $.attribute_effect(
    span,
    ($0) => ({
      ...rest,
      class: $0,
      "data-pill": true,
      "data-tone": tone(),
      "data-variant": variant()
    }),
    [
      () => pill({
        tone: tone(),
        variant: variant(),
        size: size(),
        class: $$props.class
      })
    ]
  );
  var node = $.child(span);
  $.snippet(node, () => $$props.children ?? $.noop);
  var node_1 = $.sibling(node, 2);
  {
    var consequent = ($$anchor2) => {
      var button = root();
      $.template_effect(
        ($0) => {
          $.set_class(button, 1, $0);
          $.set_attribute(button, "aria-label", dismissLabel());
        },
        [
          () => $.clsx(quietControl({ ink: "inherit", class: pillDismiss() }))
        ]
      );
      $.delegated("click", button, () => $.get(dismiss)());
      $.append($$anchor2, button);
    };
    $.if(node_1, ($$render) => {
      if ($.get(dismiss)) $$render(consequent);
    });
  }
  $.reset(span);
  $.append($$anchor, span);
  $.pop();
}
$.delegate(["click"]);
export {
  Pill as default
};
