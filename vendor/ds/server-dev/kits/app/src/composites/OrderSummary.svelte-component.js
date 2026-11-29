OrderSummary[$.FILENAME] = "kits/app/src/composites/OrderSummary.svelte";
import * as $ from "svelte/internal/server";
import { Card, DescriptionList, SectionHeading } from "@reddb-io/design-system/base";
import { orderSummary } from "./order-summary.variants.js";
function OrderSummary($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      const {
        title,
        level = 2,
        lines,
        totalLabel,
        total,
        actions,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const titleId = `${uid}-title`;
      const styles = orderSummary();
      {
        let header = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          SectionHeading($$renderer3, {
            id: titleId,
            title,
            level,
            rule: false,
            class: styles.heading()
          });
        }, footer = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          if (actions) {
            $$renderer3.push(`<!--[0--><div data-order-summary-actions=""${$.attr_class($.clsx(styles.actions()))}>`);
            $.push_element($$renderer3, "div", 57, 6);
            actions($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        };
        $.prevent_snippet_stringification(header);
        $.prevent_snippet_stringification(footer);
        Card($$renderer2, $.spread_props([
          rest,
          {
            "data-order-summary": true,
            role: "region",
            "aria-labelledby": rest["aria-label"] ? void 0 : titleId,
            class: styles.root({ class: className }),
            header,
            footer,
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<div${$.attr_class($.clsx(styles.content()))}>`);
              $.push_element($$renderer3, "div", 47, 2);
              DescriptionList($$renderer3, {
                items: lines.map((line) => ({ term: line.label, detail: line.value }))
              });
              $$renderer3.push(`<!----> <div data-order-summary-total=""${$.attr_class($.clsx(styles.total()))}>`);
              $.push_element($$renderer3, "div", 49, 4);
              $$renderer3.push(`<span>`);
              $.push_element($$renderer3, "span", 50, 6);
              $$renderer3.push(`${$.escape(totalLabel)}</span>`);
              $.pop_element();
              $$renderer3.push(` <output aria-live="polite" aria-atomic="true">`);
              $.push_element($$renderer3, "output", 51, 6);
              $$renderer3.push(`${$.escape(total)}</output>`);
              $.pop_element();
              $$renderer3.push(`</div>`);
              $.pop_element();
              $$renderer3.push(`</div>`);
              $.pop_element();
            }),
            $$slots: { header: true, footer: true, default: true }
          }
        ]));
      }
    },
    OrderSummary
  );
}
OrderSummary.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var OrderSummary_default = OrderSummary;
export {
  OrderSummary_default as default
};
