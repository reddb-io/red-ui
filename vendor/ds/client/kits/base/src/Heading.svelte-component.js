import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { defaultHeadingRole, heading } from "./heading.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "level",
  "role",
  "class",
  "children"
]);
var root = $.from_html(`<h1><!></h1>`);
var root_1 = $.from_html(`<h2><!></h2>`);
var root_2 = $.from_html(`<h3><!></h3>`);
var root_3 = $.from_html(`<h4><!></h4>`);
var root_4 = $.from_html(`<h5><!></h5>`);
var root_5 = $.from_html(`<h6><!></h6>`);
function Heading($$anchor, $$props) {
  $.push($$props, true);
  const level = $.prop($$props, "level", 3, 2), rest = $.rest_props($$props, rest_excludes);
  const resolvedRole = $.derived(() => $$props.role ?? defaultHeadingRole(level()));
  const classes = $.derived(() => heading({ role: $.get(resolvedRole), class: $$props.class }));
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    var consequent = ($$anchor2) => {
      var h1 = root();
      $.attribute_effect(h1, () => ({
        ...rest,
        "data-heading": true,
        "data-type-role": $.get(resolvedRole),
        class: $.get(classes)
      }));
      var node_1 = $.child(h1);
      $.snippet(node_1, () => $$props.children);
      $.reset(h1);
      $.append($$anchor2, h1);
    };
    var consequent_1 = ($$anchor2) => {
      var h2 = root_1();
      $.attribute_effect(h2, () => ({
        ...rest,
        "data-heading": true,
        "data-type-role": $.get(resolvedRole),
        class: $.get(classes)
      }));
      var node_2 = $.child(h2);
      $.snippet(node_2, () => $$props.children);
      $.reset(h2);
      $.append($$anchor2, h2);
    };
    var consequent_2 = ($$anchor2) => {
      var h3 = root_2();
      $.attribute_effect(h3, () => ({
        ...rest,
        "data-heading": true,
        "data-type-role": $.get(resolvedRole),
        class: $.get(classes)
      }));
      var node_3 = $.child(h3);
      $.snippet(node_3, () => $$props.children);
      $.reset(h3);
      $.append($$anchor2, h3);
    };
    var consequent_3 = ($$anchor2) => {
      var h4 = root_3();
      $.attribute_effect(h4, () => ({
        ...rest,
        "data-heading": true,
        "data-type-role": $.get(resolvedRole),
        class: $.get(classes)
      }));
      var node_4 = $.child(h4);
      $.snippet(node_4, () => $$props.children);
      $.reset(h4);
      $.append($$anchor2, h4);
    };
    var consequent_4 = ($$anchor2) => {
      var h5 = root_4();
      $.attribute_effect(h5, () => ({
        ...rest,
        "data-heading": true,
        "data-type-role": $.get(resolvedRole),
        class: $.get(classes)
      }));
      var node_5 = $.child(h5);
      $.snippet(node_5, () => $$props.children);
      $.reset(h5);
      $.append($$anchor2, h5);
    };
    var alternate = ($$anchor2) => {
      var h6 = root_5();
      $.attribute_effect(h6, () => ({
        ...rest,
        "data-heading": true,
        "data-type-role": $.get(resolvedRole),
        class: $.get(classes)
      }));
      var node_6 = $.child(h6);
      $.snippet(node_6, () => $$props.children);
      $.reset(h6);
      $.append($$anchor2, h6);
    };
    $.if(node, ($$render) => {
      if (level() === 1) $$render(consequent);
      else if (level() === 2) $$render(consequent_1, 1);
      else if (level() === 3) $$render(consequent_2, 2);
      else if (level() === 4) $$render(consequent_3, 3);
      else if (level() === 5) $$render(consequent_4, 4);
      else $$render(alternate, -1);
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Heading as default
};
