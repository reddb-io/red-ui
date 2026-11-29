import * as $ from "svelte/internal/server";
import { Card, DescriptionList, SectionHeading } from "@reddb-io/design-system/base";
import { orderSummary } from "./order-summary.variants.js";
function OrderSummary($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
        SectionHeading($$renderer3, {
          id: titleId,
          title,
          level,
          rule: false,
          class: styles.heading()
        });
      }, footer = function($$renderer3) {
        if (actions) {
          $$renderer3.push(`<!--[0--><div data-order-summary-actions=""${$.attr_class($.clsx(styles.actions()))}>`);
          actions($$renderer3);
          $$renderer3.push(`<!----></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      };
      Card($$renderer2, $.spread_props([
        rest,
        {
          "data-order-summary": true,
          role: "region",
          "aria-labelledby": rest["aria-label"] ? void 0 : titleId,
          class: styles.root({ class: className }),
          header,
          footer,
          children: ($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(styles.content()))}>`);
            DescriptionList($$renderer3, {
              items: lines.map((line) => ({ term: line.label, detail: line.value }))
            });
            $$renderer3.push(`<!----> <div data-order-summary-total=""${$.attr_class($.clsx(styles.total()))}><span>${$.escape(totalLabel)}</span> <output aria-live="polite" aria-atomic="true">${$.escape(total)}</output></div></div>`);
          },
          $$slots: { header: true, footer: true, default: true }
        }
      ]));
    }
  });
}
export {
  OrderSummary as default
};
