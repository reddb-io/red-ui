BreakdownBar[$.FILENAME] = "kits/data/src/BreakdownBar.svelte";
import * as $ from "svelte/internal/server";
import { breakdownItems } from "./core/breakdown-bar.js";
import { quietControl } from "@reddb-io/design-system/base";
import { formatChartNumber } from "./chart.js";
export * from "./core/breakdown-bar.js";
function BreakdownBar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        items,
        format = formatChartNumber,
        selected = null,
        onselectedchange,
        class: className = ""
      } = $$props;
      const resolved = $.derived(() => breakdownItems(items));
      const active = $.derived(() => resolved().some((item) => item.id === selected) ? selected : null);
      const total = $.derived(() => resolved().reduce((sum, item) => sum + item.value, 0));
      function choose(id) {
        selected = id === active() ? null : id;
        onselectedchange?.(selected);
      }
      $$renderer2.push(`<div data-breakdown-bar=""${$.attr_class(`grid min-w-0 gap-[var(--reddb-spatial-gap-sm)] ${className}`)}>`);
      $.push_element($$renderer2, "div", 27, 0);
      $$renderer2.push(`<div role="img"${$.attr("aria-label", `${label}: ${format(total())} total. ${resolved().map((item) => `${item.label} ${(item.fraction * 100).toFixed(1)}%`).join(", ")}`)} data-breakdown-segments="" class="flex h-[var(--reddb-spatial-control-height-sm)] overflow-hidden rounded-md bg-muted">`);
      $.push_element($$renderer2, "div", 28, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(resolved().filter((item) => item.value > 0));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<span${$.attr("data-breakdown-segment", item.id)} aria-hidden="true" class="min-w-0 h-full border-e border-background last:border-e-0"${$.attr_style("", {
          width: `${item.fraction * 100}%`,
          background: item.paint,
          opacity: active() && active() !== item.id ? 0.35 : 1
        })}>`);
        $.push_element($$renderer2, "span", 31, 6);
        $$renderer2.push(`</span>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` <div role="group"${$.attr("aria-label", `${label} groups`)} class="flex min-w-0 flex-wrap gap-x-[var(--reddb-spatial-gap-md)] gap-y-[var(--reddb-spatial-gap-sm)]">`);
      $.push_element($$renderer2, "div", 35, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array_1 = $.ensure_array_like(resolved());
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let item = each_array_1[$$index_1];
        $$renderer2.push(`<button type="button"${$.attr("aria-pressed", active() === item.id)}${$.attr("data-breakdown-group", item.id)}${$.attr_class($.clsx(quietControl({
          ink: "foreground",
          class: "inline-flex min-h-[var(--reddb-spatial-control-height-sm)] items-center gap-[var(--reddb-spatial-gap-sm)] border-b-2 border-transparent text-caption aria-pressed:border-foreground"
        })))}>`);
        $.push_element($$renderer2, "button", 37, 6);
        $$renderer2.push(`<span aria-hidden="true" class="size-[var(--reddb-spatial-gap-md)] shrink-0 rounded-full"${$.attr_style("", { background: item.paint })}>`);
        $.push_element($$renderer2, "span", 40, 8);
        $$renderer2.push(`</span>`);
        $.pop_element();
        $$renderer2.push(` ${$.escape(item.label)}<span class="text-ink-muted tabular-nums">`);
        $.push_element($$renderer2, "span", 41, 20);
        $$renderer2.push(`${$.escape(format(item.value))}</span>`);
        $.pop_element();
        $$renderer2.push(`</button>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--> `);
      if (active()) {
        $$renderer2.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({
          class: "min-h-[var(--reddb-spatial-control-height-sm)] text-caption underline"
        })))}>`);
        $.push_element($$renderer2, "button", 44, 16);
        $$renderer2.push(`Show all groups</button>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (total() === 0) {
        $$renderer2.push(`<!--[0--><p class="m-0 self-center text-caption text-ink-muted">`);
        $.push_element($$renderer2, "p", 45, 21);
        $$renderer2.push(`No contribution in this period.</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $.bind_props($$props, { selected });
    },
    BreakdownBar
  );
}
BreakdownBar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var BreakdownBar_default = BreakdownBar;
export {
  BreakdownBar_default as default
};
