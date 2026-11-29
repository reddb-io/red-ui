StatusBreakdown[$.FILENAME] = "kits/data/src/StatusBreakdown.svelte";
import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { statusCounts } from "./core/status-breakdown.js";
import { statusBreakdown } from "./status-breakdown.variants.js";
function StatusBreakdown($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<section data-status-breakdown=""${$.attr("aria-label", label)}${$.attr_class($.clsx(s.root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 17, 0);
      $$renderer2.push(`<p${$.attr_class($.clsx(s.heading()))}>`);
      $.push_element($$renderer2, "p", 18, 2);
      $$renderer2.push(`${$.escape(label)}<span${$.attr_class($.clsx(s.total()))}>`);
      $.push_element($$renderer2, "span", 18, 32);
      $$renderer2.push(`${$.escape(resolved().total)} total</span>`);
      $.pop_element();
      $$renderer2.push(`</p>`);
      $.pop_element();
      $$renderer2.push(` <div aria-hidden="true"${$.attr_class($.clsx(s.track()))}>`);
      $.push_element($$renderer2, "div", 19, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(resolved().items.filter((item) => item.count > 0));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<span${$.attr("data-status-segment", item.id)}${$.attr_class($.clsx(s.segment()))}${$.attr_style("", { width: `${item.fraction * 100}%`, background: item.paint })}>`);
        $.push_element($$renderer2, "span", 21, 6);
        $$renderer2.push(`</span>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` <ul${$.attr("aria-label", `${label} states`)}${$.attr_class($.clsx(s.list()))}>`);
      $.push_element($$renderer2, "ul", 24, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array_1 = $.ensure_array_like(resolved().items);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let content = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          $$renderer3.push(`<span aria-hidden="true"${$.attr_class($.clsx(s.swatch()))}${$.attr_style("", { background: item.paint })}>`);
          $.push_element($$renderer3, "span", 27, 28);
          $$renderer3.push(`</span>`);
          $.pop_element();
          $$renderer3.push(`<span>`);
          $.push_element($$renderer3, "span", 27, 109);
          $$renderer3.push(`${$.escape(item.label)}</span>`);
          $.pop_element();
          $$renderer3.push(`<span${$.attr_class($.clsx(s.count()))}>`);
          $.push_element($$renderer3, "span", 27, 134);
          $$renderer3.push(`${$.escape(item.count)}</span>`);
          $.pop_element();
        };
        let item = each_array_1[$$index_1];
        $.prevent_snippet_stringification(content);
        $$renderer2.push(`<li>`);
        $.push_element($$renderer2, "li", 26, 6);
        if (interactive) {
          $$renderer2.push(`<!--[0--><button type="button"${$.attr("data-status-filter", item.id)}${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: s.item() })))}>`);
          $.push_element($$renderer2, "button", 29, 10);
          content($$renderer2);
          $$renderer2.push(`<!----></button>`);
          $.pop_element();
        } else {
          $$renderer2.push(`<!--[-1--><span${$.attr_class($.clsx(s.item()))}>`);
          $.push_element($$renderer2, "span", 30, 15);
          content($$renderer2);
          $$renderer2.push(`<!----></span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (resolved().total === 0) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.empty()))}>`);
        $.push_element($$renderer2, "p", 34, 28);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    StatusBreakdown
  );
}
StatusBreakdown.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var StatusBreakdown_default = StatusBreakdown;
export {
  StatusBreakdown_default as default
};
