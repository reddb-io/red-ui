import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { MediaObject, SectionHeading, Stack } from "@reddb-io/design-system/base";
import { productFeature } from "./product-feature.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "level",
  "mediaSide",
  "media",
  "children",
  "actions",
  "class"
]);
var root = $.from_html(`<div data-product-feature-body=""><!></div>`);
var root_1 = $.from_html(`<div data-product-feature-actions=""><!></div>`);
var root_2 = $.from_html(`<!> <!> <!>`, 1);
function ProductFeature($$anchor, $$props) {
  const instanceId = $.props_id();
  $.push($$props, true);
  const headingId = `${instanceId}-title`;
  const level = $.prop($$props, "level", 3, 2), mediaSide = $.prop($$props, "mediaSide", 3, "start"), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => productFeature({ mediaSide: mediaSide() }));
  {
    let $0 = $.derived(() => $.get(slots).media());
    let $1 = $.derived(() => $.get(slots).content());
    let $2 = $.derived(() => $.get(slots).root({ class: $$props.class }));
    MediaObject($$anchor, $.spread_props(() => rest, {
      "data-product-feature": true,
      role: "region",
      get "aria-labelledby"() {
        return headingId;
      },
      get media() {
        return $$props.media;
      },
      gap: "lg",
      get mediaClass() {
        return $.get($0);
      },
      get contentClass() {
        return $.get($1);
      },
      get class() {
        return $.get($2);
      },
      children: ($$anchor2, $$slotProps) => {
        Stack($$anchor2, {
          gap: "layout-sm",
          children: ($$anchor3, $$slotProps2) => {
            var fragment_2 = root_2();
            var node = $.first_child(fragment_2);
            {
              let $02 = $.derived(() => $.get(slots).heading());
              SectionHeading(node, {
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
            var node_1 = $.sibling(node, 2);
            {
              var consequent = ($$anchor4) => {
                var div = root();
                var node_2 = $.child(div);
                $.snippet(node_2, () => $$props.children);
                $.reset(div);
                $.template_effect(($02) => $.set_class(div, 1, $02), [() => $.clsx($.get(slots).body())]);
                $.append($$anchor4, div);
              };
              $.if(node_1, ($$render) => {
                if ($$props.children) $$render(consequent);
              });
            }
            var node_3 = $.sibling(node_1, 2);
            {
              var consequent_1 = ($$anchor4) => {
                var div_1 = root_1();
                var node_4 = $.child(div_1);
                $.snippet(node_4, () => $$props.actions);
                $.reset(div_1);
                $.template_effect(($02) => $.set_class(div_1, 1, $02), [() => $.clsx($.get(slots).actions())]);
                $.append($$anchor4, div_1);
              };
              $.if(node_3, ($$render) => {
                if ($$props.actions) $$render(consequent_1);
              });
            }
            $.append($$anchor3, fragment_2);
          },
          $$slots: { default: true }
        });
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  ProductFeature as default
};
