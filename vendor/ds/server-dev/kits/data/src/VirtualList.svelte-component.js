VirtualList[$.FILENAME] = "kits/data/src/VirtualList.svelte";
import * as $ from "svelte/internal/server";
import { virtualRange, virtualKeys } from "./virtual-list.js";
import { virtualList } from "./virtual-list.variants.js";
function VirtualList($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        items,
        rowKey,
        rowUnits = 2,
        visibleRows = 6,
        overscan = 2,
        children,
        emptyLabel = "No items.",
        class: className
      } = $$props;
      const styles = virtualList();
      let root = void 0;
      let unit = 0;
      let top = 0;
      let focused = void 0;
      const keys = $.derived(() => virtualKeys(items, rowKey, rowUnits, visibleRows));
      const height = $.derived(() => (unit || 32) * rowUnits);
      const range = $.derived(() => virtualRange(items.length, height(), height() * visibleRows, top, overscan));
      const indices = $.derived(() => {
        const result = Array.from({ length: range().end - range().start }, (_, i) => range().start + i);
        const pinned = focused === void 0 ? -1 : keys().indexOf(focused);
        if (pinned >= 0 && !result.includes(pinned)) result.push(pinned);
        return result.sort((a, b) => a - b);
      });
      const rowHeight = $.derived(() => `calc(var(--reddb-spatial-control-height-md) * ${rowUnits})`);
      $$renderer2.push(`<div data-virtual-list=""${$.attr_class($.clsx(styles.root({ class: className })))} role="region"${$.attr("aria-label", label)} tabindex="0"${$.attr_style("", {
        height: `calc(var(--reddb-spatial-control-height-md) * ${rowUnits * visibleRows})`
      })}>`);
      $.push_element($$renderer2, "div", 38, 0);
      $$renderer2.push(`<span aria-hidden="true"${$.attr_class($.clsx(styles.probe()))}>`);
      $.push_element($$renderer2, "span", 43, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (items.length) {
        $$renderer2.push(`<!--[0--><ul${$.attr_class($.clsx(styles.list()))}${$.attr("aria-label", label)}>`);
        $.push_element($$renderer2, "ul", 45, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(indices());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let index = each_array[$$index];
          const previous = indices().indexOf(index) === 0 ? -1 : indices()[indices().indexOf(index) - 1];
          if (index > previous + 1) {
            $$renderer2.push(`<!--[0--><li role="presentation" aria-hidden="true"${$.attr_style("", { height: `calc(${rowHeight()} * ${index - previous - 1})` })}>`);
            $.push_element($$renderer2, "li", 48, 34);
            $$renderer2.push(`</li>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> <li${$.attr_class($.clsx(styles.row()))}${$.attr("aria-posinset", index + 1)}${$.attr("aria-setsize", items.length)}${$.attr("data-virtual-key", keys()[index])}${$.attr_style("", { height: rowHeight() })}>`);
          $.push_element($$renderer2, "li", 49, 8);
          children($$renderer2, items[index], index);
          $$renderer2.push(`<!----></li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--> `);
        if ((indices().at(-1) ?? -1) < items.length - 1) {
          $$renderer2.push(`<!--[0--><li role="presentation" aria-hidden="true"${$.attr_style("", {
            height: `calc(${rowHeight()} * ${items.length - (indices().at(-1) ?? -1) - 1})`
          })}>`);
          $.push_element($$renderer2, "li", 53, 53);
          $$renderer2.push(`</li>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></ul>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><p${$.attr_class($.clsx(styles.empty()))}>`);
        $.push_element($$renderer2, "p", 55, 9);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    VirtualList
  );
}
VirtualList.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var VirtualList_default = VirtualList;
export {
  VirtualList_default as default
};
