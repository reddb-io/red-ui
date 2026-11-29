import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { statusCounts } from "./core/status-breakdown.js";
import { statusBreakdown } from "./status-breakdown.variants.js";
function StatusBreakdown($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      items,
      selected = null,
      interactive = false,
      onselectedchange,
      emptyLabel = "No items",
      class: className
    } = $$props;
    const s = statusBreakdown();
    const resolved = $.derived(() => statusCounts(items));
    $$renderer2.push(`<section data-status-breakdown=""${$.attr("aria-label", label)}${$.attr_class($.clsx(s.root({ class: className })))}><p${$.attr_class($.clsx(s.heading()))}>${$.escape(label)}<span${$.attr_class($.clsx(s.total()))}>${$.escape(resolved().total)} total</span></p> <div aria-hidden="true"${$.attr_class($.clsx(s.track()))}><!--[-->`);
    const each_array = $.ensure_array_like(resolved().items.filter((item) => item.count > 0));
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      $$renderer2.push(`<span${$.attr("data-status-segment", item.id)}${$.attr_class($.clsx(s.segment()))}${$.attr_style("", { width: `${item.fraction * 100}%`, background: item.paint })}></span>`);
    }
    $$renderer2.push(`<!--]--></div> <ul${$.attr("aria-label", `${label} states`)}${$.attr_class($.clsx(s.list()))}><!--[-->`);
    const each_array_1 = $.ensure_array_like(resolved().items);
    for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
      let content = function($$renderer3) {
        $$renderer3.push(`<span aria-hidden="true"${$.attr_class($.clsx(s.swatch()))}${$.attr_style("", { background: item.paint })}></span><span>${$.escape(item.label)}</span><span${$.attr_class($.clsx(s.count()))}>${$.escape(item.count)}</span>`);
      };
      let item = each_array_1[$$index_1];
      $$renderer2.push(`<li>`);
      if (interactive) {
        $$renderer2.push(`<!--[0--><button type="button"${$.attr("data-status-filter", item.id)}${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: s.item() })))}>`);
        content($$renderer2);
        $$renderer2.push(`<!----></button>`);
      } else {
        $$renderer2.push(`<!--[-1--><span${$.attr_class($.clsx(s.item()))}>`);
        content($$renderer2);
        $$renderer2.push(`<!----></span>`);
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ul> `);
    if (resolved().total === 0) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.empty()))}>${$.escape(emptyLabel)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section>`);
  });
}
export {
  StatusBreakdown as default
};
