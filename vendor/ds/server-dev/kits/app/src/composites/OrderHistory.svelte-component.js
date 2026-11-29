OrderHistory[$.FILENAME] = "kits/app/src/composites/OrderHistory.svelte";
import * as $ from "svelte/internal/server";
import { SectionHeading, Table } from "@reddb-io/design-system/base";
import { DEFAULT_ORDER_HISTORY_LABELS, orderHistory } from "./order-history.variants.js";
function OrderHistory($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      const {
        title,
        level = 2,
        caption,
        orders,
        labels = {},
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const titleId = `${uid}-title`;
      const vocabulary = $.derived(() => ({ ...DEFAULT_ORDER_HISTORY_LABELS, ...labels }));
      const columns = $.derived(() => [
        { key: "order", header: vocabulary().order },
        { key: "placed", header: vocabulary().placed },
        { key: "status", header: vocabulary().status },
        { key: "total", header: vocabulary().total }
      ]);
      const rows = $.derived(() => orders.map((order) => ({
        order: order.id,
        placed: order.placed,
        status: order.status,
        total: order.total
      })));
      const styles = orderHistory();
      $.prevent_snippet_stringification(cell);
      function cell($$renderer3, { column, value, rowIndex }) {
        $.validate_snippet_args($$renderer3);
        if (column.key === "placed") {
          $$renderer3.push(`<!--[0--><time${$.attr("datetime", orders[rowIndex]?.placedAt)}>`);
          $.push_element($$renderer3, "time", 66, 4);
          $$renderer3.push(`${$.escape(value)}</time>`);
          $.pop_element();
        } else {
          $$renderer3.push(`<!--[-1-->${$.escape(value)}`);
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer2.push(`<section${$.attributes({
        ...rest,
        "data-order-history": true,
        "aria-labelledby": rest["aria-label"] ? void 0 : titleId,
        class: $.clsx(styles.root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "section", 54, 0);
      SectionHeading($$renderer2, {
        id: titleId,
        title,
        level,
        rule: false,
        class: styles.heading()
      });
      $$renderer2.push(`<!----> `);
      Table($$renderer2, {
        caption,
        columns: columns(),
        rows: rows(),
        rowHeader: "order",
        cell
      });
      $$renderer2.push(`<!----></section>`);
      $.pop_element();
    },
    OrderHistory
  );
}
OrderHistory.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var OrderHistory_default = OrderHistory;
export {
  OrderHistory_default as default
};
