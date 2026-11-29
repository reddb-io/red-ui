import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { AspectRatio, Card, Heading, Link } from "@reddb-io/design-system/base";
import { categoryPreview } from "./category-preview.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "name",
  "href",
  "description",
  "media",
  "ratio",
  "headingLevel",
  "class"
]);
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<!> <div data-category-preview-content=""><!> <!></div>`, 1);
function CategoryPreview($$anchor, $$props) {
  const instanceId = $.props_id();
  $.push($$props, true);
  const linkId = `${instanceId}-link`;
  const ratio = $.prop($$props, "ratio", 3, 4 / 3), headingLevel = $.prop($$props, "headingLevel", 3, 3), rest = $.rest_props($$props, rest_excludes);
  const slots = categoryPreview();
  {
    let $0 = $.derived(() => slots.root({ class: $$props.class }));
    Card($$anchor, $.spread_props(() => rest, {
      "data-category-preview": true,
      role: "article",
      get "aria-labelledby"() {
        return linkId;
      },
      variant: "plain",
      padding: "none",
      get class() {
        return $.get($0);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = root_1();
        var node = $.first_child(fragment_1);
        {
          let $02 = $.derived(() => slots.media());
          AspectRatio(node, {
            get ratio() {
              return ratio();
            },
            get class() {
              return $.get($02);
            },
            children: ($$anchor3, $$slotProps2) => {
              var fragment_2 = $.comment();
              var node_1 = $.first_child(fragment_2);
              $.snippet(node_1, () => $$props.media);
              $.append($$anchor3, fragment_2);
            },
            $$slots: { default: true }
          });
        }
        var div = $.sibling(node, 2);
        var node_2 = $.child(div);
        {
          let $02 = $.derived(() => slots.name());
          Heading(node_2, {
            get level() {
              return headingLevel();
            },
            role: "heading",
            get class() {
              return $.get($02);
            },
            children: ($$anchor3, $$slotProps2) => {
              Link($$anchor3, {
                get id() {
                  return linkId;
                },
                get href() {
                  return $$props.href;
                },
                children: ($$anchor4, $$slotProps3) => {
                  $.next();
                  var text = $.text();
                  $.template_effect(() => $.set_text(text, $$props.name));
                  $.append($$anchor4, text);
                },
                $$slots: { default: true }
              });
            },
            $$slots: { default: true }
          });
        }
        var node_3 = $.sibling(node_2, 2);
        {
          var consequent = ($$anchor3) => {
            var p = root();
            var text_1 = $.only_child(p, true);
            $.template_effect(
              ($02) => {
                $.set_class(p, 1, $02);
                $.set_text(text_1, $$props.description);
              },
              [() => $.clsx(slots.description())]
            );
            $.append($$anchor3, p);
          };
          $.if(node_3, ($$render) => {
            if ($$props.description) $$render(consequent);
          });
        }
        $.reset(div);
        $.template_effect(($02) => $.set_class(div, 1, $02), [() => $.clsx(slots.content())]);
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  CategoryPreview as default
};
