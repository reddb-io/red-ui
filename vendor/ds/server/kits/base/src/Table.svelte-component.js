import * as $ from "svelte/internal/server";
import { table as tableAppearance } from "./table.variants.js";
function Table($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const uid = $.props_id($$renderer2);
    let {
      caption,
      columns,
      rows,
      rowHeader = columns[0]?.key,
      cell,
      class: className,
      containerClass,
      captionClass,
      headerClass,
      rowClass,
      headClass,
      cellClass,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const captionId = `${uid}-caption`;
    const styles = tableAppearance();
    $$renderer2.push(`<div data-table-scroll="" role="region"${$.attr("aria-labelledby", captionId)} tabindex="0"${$.attr_class($.clsx(styles.root({ class: containerClass })))}><table${$.attributes({
      ...rest,
      "data-table": true,
      class: $.clsx(styles.table({ class: className }))
    })}><caption${$.attr("id", captionId)}${$.attr_class($.clsx(styles.caption({ class: captionClass })))}>${$.escape(caption)}</caption><thead${$.attr_class($.clsx(styles.header({ class: headerClass })))}><tr${$.attr_class($.clsx(styles.row({ class: rowClass })))}><!--[-->`);
    const each_array = $.ensure_array_like(columns);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let column = each_array[$$index];
      $$renderer2.push(`<th scope="col"${$.attr_class($.clsx(styles.head({ class: headClass })))}>${$.escape(column.header)}</th>`);
    }
    $$renderer2.push(`<!--]--></tr></thead><tbody><!--[-->`);
    const each_array_1 = $.ensure_array_like(rows);
    for (let rowIndex = 0, $$length = each_array_1.length; rowIndex < $$length; rowIndex++) {
      let row = each_array_1[rowIndex];
      $$renderer2.push(`<tr${$.attr_class($.clsx(styles.row({ class: rowClass })))}><!--[-->`);
      const each_array_2 = $.ensure_array_like(columns);
      for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
        let column = each_array_2[$$index_1];
        const value = row[column.key];
        if (column.key === rowHeader) {
          $$renderer2.push(`<!--[0--><th scope="row"${$.attr_class($.clsx(styles.cell({ class: cellClass })))}>`);
          if (cell) {
            $$renderer2.push("<!--[0-->");
            cell($$renderer2, { column, row, value, rowIndex });
            $$renderer2.push(`<!---->`);
          } else {
            $$renderer2.push(`<!--[-1-->${$.escape(value)}`);
          }
          $$renderer2.push(`<!--]--></th>`);
        } else {
          $$renderer2.push(`<!--[-1--><td${$.attr_class($.clsx(styles.cell({ class: cellClass })))}>`);
          if (cell) {
            $$renderer2.push("<!--[0-->");
            cell($$renderer2, { column, row, value, rowIndex });
            $$renderer2.push(`<!---->`);
          } else {
            $$renderer2.push(`<!--[-1-->${$.escape(value)}`);
          }
          $$renderer2.push(`<!--]--></td>`);
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></tr>`);
    }
    $$renderer2.push(`<!--]--></tbody></table></div>`);
  });
}
export {
  Table as default
};
