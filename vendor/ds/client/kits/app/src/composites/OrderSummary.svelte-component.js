import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Card, DescriptionList, SectionHeading } from "@reddb-io/design-system/base";
import { orderSummary } from "./order-summary.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "level",
  "lines",
  "totalLabel",
  "total",
  "actions",
  "class"
]);
var root = $.from_html(`<div data-order-summary-actions=""><!></div>`);
var root_1 = $.from_html(`<div><!> <div data-order-summary-total=""><span> </span> <output aria-live="polite" aria-atomic="true"> </output></div></div>`);
function OrderSummary($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const level = $.prop($$props, "level", 3, 2), rest = $.rest_props($$props, rest_excludes);
  const titleId = `${uid}-title`;
  const styles = orderSummary();
  {
    const header = ($$anchor2) => {
      {
        let $02 = $.derived(() => styles.heading());
        SectionHeading($$anchor2, {
          get id() {
            return titleId;
          },
          get title() {
            return $$props.title;
          },
          get level() {
            return level();
          },
          rule: false,
          get class() {
            return $.get($02);
          }
        });
      }
    };
    const footer = ($$anchor2) => {
      var fragment_2 = $.comment();
      var node = $.first_child(fragment_2);
      {
        var consequent = ($$anchor3) => {
          var div = root();
          var node_1 = $.child(div);
          $.snippet(node_1, () => $$props.actions);
          $.reset(div);
          $.template_effect(($02) => $.set_class(div, 1, $02), [() => $.clsx(styles.actions())]);
          $.append($$anchor3, div);
        };
        $.if(node, ($$render) => {
          if ($$props.actions) $$render(consequent);
        });
      }
      $.append($$anchor2, fragment_2);
    };
    let $0 = $.derived(() => rest["aria-label"] ? void 0 : titleId);
    let $1 = $.derived(() => styles.root({ class: $$props.class }));
    Card($$anchor, $.spread_props(() => rest, {
      "data-order-summary": true,
      role: "region",
      get "aria-labelledby"() {
        return $.get($0);
      },
      get class() {
        return $.get($1);
      },
      header,
      footer,
      children: ($$anchor2, $$slotProps) => {
        var div_1 = root_1();
        var node_2 = $.child(div_1);
        {
          let $02 = $.derived(() => $$props.lines.map((line) => ({ term: line.label, detail: line.value })));
          DescriptionList(node_2, {
            get items() {
              return $.get($02);
            }
          });
        }
        var div_2 = $.sibling(node_2, 2);
        var span = $.child(div_2);
        var text = $.only_child(span, true);
        var output = $.sibling(span, 2);
        var text_1 = $.only_child(output, true);
        $.reset(div_2);
        $.reset(div_1);
        $.template_effect(
          ($02, $12) => {
            $.set_class(div_1, 1, $02);
            $.set_class(div_2, 1, $12);
            $.set_text(text, $$props.totalLabel);
            $.set_text(text_1, $$props.total);
          },
          [() => $.clsx(styles.content()), () => $.clsx(styles.total())]
        );
        $.append($$anchor2, div_1);
      },
      $$slots: { header: true, footer: true, default: true }
    }));
  }
  $.pop();
}
export {
  OrderSummary as default
};
