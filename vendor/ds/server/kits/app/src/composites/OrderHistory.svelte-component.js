import * as $ from "svelte/internal/server";
import { SectionHeading, Table } from "@reddb-io/design-system/base";
import { DEFAULT_ORDER_HISTORY_LABELS, orderHistory } from "./order-history.variants.js";
function OrderHistory($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    function cell($$renderer3, { column, value, rowIndex }) {
      if (column.key === "placed") {
        $$renderer3.push(`<!--[0--><time${$.attr("datetime", orders[rowIndex]?.placedAt)}>${$.escape(value)}</time>`);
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
  });
}
export {
  OrderHistory as default
};
