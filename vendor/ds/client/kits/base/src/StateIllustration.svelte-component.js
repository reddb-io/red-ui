import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { illustrationNodes, illustrationAttributes } from "./core/state-illustration.js";
import { stateIllustration } from "./state-illustration.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "art",
  "size",
  "accent",
  "decorative",
  "label",
  "class"
]);
var root = $.from_svg(`<svg><!></svg>`);
function StateIllustration($$anchor, $$props) {
  $.push($$props, true);
  const geometry = ($$anchor2, children = $.noop) => {
    var fragment = $.comment();
    var node_1 = $.first_child(fragment);
    $.each(node_1, 17, children, $.index, ($$anchor3, node) => {
      var fragment_1 = $.comment();
      var node_2 = $.first_child(fragment_1);
      $.element(node_2, () => $.get(node).tag, true, ($$element, $$anchor4) => {
        $.attribute_effect($$element, ($0) => ({ ...$0 }), [() => illustrationAttributes($.get(node), $$props.accent)]);
        var fragment_2 = $.comment();
        var node_3 = $.first_child(fragment_2);
        {
          var consequent = ($$anchor5) => {
            geometry($$anchor5, () => $.get(node).children);
          };
          $.if(node_3, ($$render) => {
            if ($.get(node).children) $$render(consequent);
          });
        }
        $.append($$anchor4, fragment_2);
      });
      $.append($$anchor3, fragment_1);
    });
    $.append($$anchor2, fragment);
  };
  let size = $.prop($$props, "size", 3, "md"), decorative = $.prop($$props, "decorative", 3, true), rest = $.rest_props($$props, rest_excludes);
  const nodes = $.derived(() => illustrationNodes($$props.art));
  const name = $.derived(() => {
    if (!decorative() && !$$props.label?.trim()) throw new Error("StateIllustration requires label when decorative is false");
    return decorative() ? void 0 : $$props.label;
  });
  var svg = root();
  $.attribute_effect(
    svg,
    ($0) => ({
      ...rest,
      xmlns: "http://www.w3.org/2000/svg",
      width: "480",
      height: "300",
      viewBox: "0 0 480 300",
      role: decorative() ? void 0 : "img",
      "aria-label": $.get(name),
      "aria-hidden": decorative() ? true : void 0,
      focusable: "false",
      "data-state-illustration": $$props.art.name,
      class: $0
    }),
    [
      () => stateIllustration({ size: size(), class: $$props.class })
    ]
  );
  var node_4 = $.child(svg);
  geometry(node_4, () => $.get(nodes));
  $.reset(svg);
  $.append($$anchor, svg);
  $.pop();
}
export {
  StateIllustration as default
};
