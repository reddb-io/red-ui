Table[$.FILENAME] = "kits/base/src/Table.svelte";
import * as $ from "svelte/internal/server";
import { table as tableAppearance } from "./table.variants.js";
function Table($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<div data-table-scroll="" role="region"${$.attr("aria-labelledby", captionId)} tabindex="0"${$.attr_class($.clsx(styles.root({ class: containerClass })))}>`);
      $.push_element($$renderer2, "div", 61, 0);
      $$renderer2.push(`<table${$.attributes({
        ...rest,
        "data-table": true,
        class: $.clsx(styles.table({ class: className }))
      })}>`);
      $.push_element($$renderer2, "table", 68, 2);
      $$renderer2.push(`<caption${$.attr("id", captionId)}${$.attr_class($.clsx(styles.caption({ class: captionClass })))}>`);
      $.push_element($$renderer2, "caption", 69, 4);
      $$renderer2.push(`${$.escape(caption)}</caption>`);
      $.pop_element();
      $$renderer2.push(`<thead${$.attr_class($.clsx(styles.header({ class: headerClass })))}>`);
      $.push_element($$renderer2, "thead", 70, 4);
      $$renderer2.push(`<tr${$.attr_class($.clsx(styles.row({ class: rowClass })))}>`);
      $.push_element($$renderer2, "tr", 71, 6);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(columns);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let column = each_array[$$index];
        $$renderer2.push(`<th scope="col"${$.attr_class($.clsx(styles.head({ class: headClass })))}>`);
        $.push_element($$renderer2, "th", 73, 10);
        $$renderer2.push(`${$.escape(column.header)}</th>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></tr>`);
      $.pop_element();
      $$renderer2.push(`</thead>`);
      $.pop_element();
      $$renderer2.push(`<tbody>`);
      $.push_element($$renderer2, "tbody", 77, 4);
      $$renderer2.push(`<!--[-->`);
      const each_array_1 = $.ensure_array_like(rows);
      for (let rowIndex = 0, $$length = each_array_1.length; rowIndex < $$length; rowIndex++) {
        let row = each_array_1[rowIndex];
        $$renderer2.push(`<tr${$.attr_class($.clsx(styles.row({ class: rowClass })))}>`);
        $.push_element($$renderer2, "tr", 79, 8);
        $$renderer2.push(`<!--[-->`);
        const each_array_2 = $.ensure_array_like(columns);
        for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
          let column = each_array_2[$$index_1];
          const value = row[column.key];
          if (column.key === rowHeader) {
            $$renderer2.push(`<!--[0--><th scope="row"${$.attr_class($.clsx(styles.cell({ class: cellClass })))}>`);
            $.push_element($$renderer2, "th", 83, 14);
            if (cell) {
              $$renderer2.push("<!--[0-->");
              cell($$renderer2, { column, row, value, rowIndex });
              $$renderer2.push(`<!---->`);
            } else {
              $$renderer2.push(`<!--[-1-->${$.escape(value)}`);
            }
            $$renderer2.push(`<!--]--></th>`);
            $.pop_element();
          } else {
            $$renderer2.push(`<!--[-1--><td${$.attr_class($.clsx(styles.cell({ class: cellClass })))}>`);
            $.push_element($$renderer2, "td", 87, 14);
            if (cell) {
              $$renderer2.push("<!--[0-->");
              cell($$renderer2, { column, row, value, rowIndex });
              $$renderer2.push(`<!---->`);
            } else {
              $$renderer2.push(`<!--[-1-->${$.escape(value)}`);
            }
            $$renderer2.push(`<!--]--></td>`);
            $.pop_element();
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></tr>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></tbody>`);
      $.pop_element();
      $$renderer2.push(`</table>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    Table
  );
}
Table.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Table_default = Table;
export {
  Table_default as default
};
