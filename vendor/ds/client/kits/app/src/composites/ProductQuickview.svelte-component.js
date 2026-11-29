import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Dialog } from "@reddb-io/design-system/base";
import { productQuickview } from "./product-quickview.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "triggerLabel",
  "title",
  "description",
  "trigger",
  "media",
  "children",
  "actions",
  "class",
  "dialogClass"
]);
var root = $.from_html(`<div data-product-quickview-media=""><!></div>`);
var root_1 = $.from_html(`<div data-product-quickview-content=""><!> <div data-product-quickview-body=""><!></div></div>`);
var root_2 = $.from_html(`<div><!></div>`);
function ProductQuickview($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(productQuickview);
  var div = root_2();
  $.attribute_effect(div, ($0) => ({ ...rest, "data-product-quickview": true, class: $0 }), [() => $.get(slots).root({ class: $$props.class })]);
  var node = $.child(div);
  {
    let $0 = $.derived(() => $.get(slots).dialog({ class: $$props.dialogClass }));
    Dialog(node, {
      get triggerLabel() {
        return $$props.triggerLabel;
      },
      get title() {
        return $$props.title;
      },
      get description() {
        return $$props.description;
      },
      get trigger() {
        return $$props.trigger;
      },
      get actions() {
        return $$props.actions;
      },
      initialFocus: "body",
      get class() {
        return $.get($0);
      },
      children: ($$anchor2, $$slotProps) => {
        var div_1 = root_1();
        var node_1 = $.child(div_1);
        {
          var consequent = ($$anchor3) => {
            var div_2 = root();
            var node_2 = $.child(div_2);
            $.snippet(node_2, () => $$props.media);
            $.reset(div_2);
            $.template_effect(($02) => $.set_class(div_2, 1, $02), [() => $.clsx($.get(slots).media())]);
            $.append($$anchor3, div_2);
          };
          $.if(node_1, ($$render) => {
            if ($$props.media) $$render(consequent);
          });
        }
        var div_3 = $.sibling(node_1, 2);
        var node_3 = $.child(div_3);
        $.snippet(node_3, () => $$props.children ?? $.noop);
        $.reset(div_3);
        $.reset(div_1);
        $.template_effect(
          ($02, $1) => {
            $.set_class(div_1, 1, $02);
            $.set_class(div_3, 1, $1);
          },
          [
            () => $.clsx($.get(slots).content()),
            () => $.clsx($.get(slots).body())
          ]
        );
        $.append($$anchor2, div_1);
      },
      $$slots: { default: true }
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  ProductQuickview as default
};
