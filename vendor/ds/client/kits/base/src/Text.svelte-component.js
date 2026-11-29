import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { warnDeprecated } from "./deprecation.js";
import { defaultTextInk, text } from "./text.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "role",
  "ink",
  "tone",
  "as",
  "class",
  "children"
]);
var root = $.from_html(`<span><!></span>`);
var root_1 = $.from_html(`<div><!></div>`);
var root_2 = $.from_html(`<small><!></small>`);
var root_3 = $.from_html(`<p><!></p>`);
function Text($$anchor, $$props) {
  $.push($$props, true);
  const role = $.prop($$props, "role", 3, "body"), as = $.prop($$props, "as", 3, "p"), rest = $.rest_props($$props, rest_excludes);
  const resolvedInk = $.derived(() => $$props.ink ?? $$props.tone ?? defaultTextInk(role()));
  const classes = $.derived(() => text({ role: role(), ink: $.get(resolvedInk), class: $$props.class }));
  $.user_effect(() => {
    if ($$props.tone !== void 0) warnDeprecated("Text", `tone="${$$props.tone}"`, `ink="${$$props.tone}"`);
  });
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var span = root();
      $.attribute_effect(span, () => ({
        ...rest,
        "data-text": true,
        "data-type-role": role(),
        class: $.get(classes)
      }));
      var node_1 = $.child(span);
      $.snippet(node_1, () => $$props.children);
      $.reset(span);
      $.append($$anchor2, span);
    };
    var consequent_1 = ($$anchor2) => {
      var div = root_1();
      $.attribute_effect(div, () => ({
        ...rest,
        "data-text": true,
        "data-type-role": role(),
        class: $.get(classes)
      }));
      var node_2 = $.child(div);
      $.snippet(node_2, () => $$props.children);
      $.reset(div);
      $.append($$anchor2, div);
    };
    var consequent_2 = ($$anchor2) => {
      var small = root_2();
      $.attribute_effect(small, () => ({
        ...rest,
        "data-text": true,
        "data-type-role": role(),
        class: $.get(classes)
      }));
      var node_3 = $.child(small);
      $.snippet(node_3, () => $$props.children);
      $.reset(small);
      $.append($$anchor2, small);
    };
    var alternate = ($$anchor2) => {
      var p = root_3();
      $.attribute_effect(p, () => ({
        ...rest,
        "data-text": true,
        "data-type-role": role(),
        class: $.get(classes)
      }));
      var node_4 = $.child(p);
      $.snippet(node_4, () => $$props.children);
      $.reset(p);
      $.append($$anchor2, p);
    };
    $.if(node, ($$render) => {
      if (as() === "span") $$render(consequent);
      else if (as() === "div") $$render(consequent_1, 1);
      else if (as() === "small") $$render(consequent_2, 2);
      else $$render(alternate, -1);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Text as default
};
