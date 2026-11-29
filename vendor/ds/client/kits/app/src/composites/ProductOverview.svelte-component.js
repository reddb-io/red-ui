import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Image, SectionHeading, Stack } from "@reddb-io/design-system/base";
import { productOverview } from "./product-overview.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "price",
  "level",
  "media",
  "image",
  "priority",
  "children",
  "actions",
  "class"
]);
var root = $.from_html(`<p data-product-overview-price=""> </p>`);
var root_1 = $.from_html(`<div data-product-overview-body=""><!></div>`);
var root_2 = $.from_html(`<div data-product-overview-actions=""><!></div>`);
var root_3 = $.from_html(`<!> <!> <!> <!>`, 1);
var root_4 = $.from_html(`<section><div data-product-overview-media=""><!></div> <!></section>`);
function ProductOverview($$anchor, $$props) {
  const instanceId = $.props_id();
  $.push($$props, true);
  const headingId = `${instanceId}-title`;
  const level = $.prop($$props, "level", 3, 2), priority = $.prop($$props, "priority", 3, false), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(productOverview);
  var section = root_4();
  $.attribute_effect(
    section,
    ($0) => ({
      ...rest,
      "data-product-overview": true,
      "aria-labelledby": headingId,
      class: $0
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var div = $.child(section);
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      $.snippet(node_1, () => $$props.media);
      $.append($$anchor2, fragment);
    };
    var consequent_1 = ($$anchor2) => {
      Image($$anchor2, $.spread_props(() => $$props.image, {
        get priority() {
          return priority();
        },
        class: "w-full"
      }));
    };
    $.if(node, ($$render) => {
      if ($$props.media) $$render(consequent);
      else if ($$props.image) $$render(consequent_1, 1);
    });
  }
  $.reset(div);
  var node_2 = $.sibling(div, 2);
  {
    let $0 = $.derived(() => $.get(slots).content());
    Stack(node_2, {
      gap: "layout-sm",
      get class() {
        return $.get($0);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_2 = root_3();
        var node_3 = $.first_child(fragment_2);
        {
          let $02 = $.derived(() => $.get(slots).heading());
          SectionHeading(node_3, {
            get title() {
              return $$props.title;
            },
            get description() {
              return $$props.description;
            },
            get level() {
              return level();
            },
            get titleId() {
              return headingId;
            },
            rule: false,
            get class() {
              return $.get($02);
            }
          });
        }
        var node_4 = $.sibling(node_3, 2);
        {
          var consequent_2 = ($$anchor3) => {
            var p = root();
            var text = $.only_child(p, true);
            $.template_effect(
              ($02) => {
                $.set_class(p, 1, $02);
                $.set_text(text, $$props.price);
              },
              [() => $.clsx($.get(slots).price())]
            );
            $.append($$anchor3, p);
          };
          $.if(node_4, ($$render) => {
            if ($$props.price) $$render(consequent_2);
          });
        }
        var node_5 = $.sibling(node_4, 2);
        {
          var consequent_3 = ($$anchor3) => {
            var div_1 = root_1();
            var node_6 = $.child(div_1);
            $.snippet(node_6, () => $$props.children);
            $.reset(div_1);
            $.template_effect(($02) => $.set_class(div_1, 1, $02), [() => $.clsx($.get(slots).body())]);
            $.append($$anchor3, div_1);
          };
          $.if(node_5, ($$render) => {
            if ($$props.children) $$render(consequent_3);
          });
        }
        var node_7 = $.sibling(node_5, 2);
        {
          var consequent_4 = ($$anchor3) => {
            var div_2 = root_2();
            var node_8 = $.child(div_2);
            $.snippet(node_8, () => $$props.actions);
            $.reset(div_2);
            $.template_effect(($02) => $.set_class(div_2, 1, $02), [() => $.clsx($.get(slots).actions())]);
            $.append($$anchor3, div_2);
          };
          $.if(node_7, ($$render) => {
            if ($$props.actions) $$render(consequent_4);
          });
        }
        $.append($$anchor2, fragment_2);
      },
      $$slots: { default: true }
    });
  }
  $.reset(section);
  $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx($.get(slots).media())]);
  $.append($$anchor, section);
  $.pop();
}
export {
  ProductOverview as default
};
