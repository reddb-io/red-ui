import * as $ from "svelte/internal/server";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { uniqueEntities, stateCellWidth } from "./operational.js";
import { operationalView } from "./operational.variants.js";
function StateGrid($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      items,
      cellWidth = 12,
      selected = null,
      interactive = false,
      onselectedchange,
      emptyLabel = "No entities",
      class: className
    } = $$props;
    const s = operationalView();
    const cells = $.derived(() => uniqueEntities(items, "StateGrid"));
    const width = $.derived(() => stateCellWidth(cellWidth));
    $$renderer2.push(`<div data-state-grid=""${$.attr_class($.clsx(s.root({ class: className })))}>`);
    if (cells().length) {
      $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", label)}${$.attr_class($.clsx(s.grid()))}${$.attr_style("", {
        "grid-template-columns": `repeat(auto-fit, minmax(min(100%, ${width()}ch), 1fr))`
      })}><!--[-->`);
      const each_array = $.ensure_array_like(cells());
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<li${$.attr_class($.clsx(s.stateItem()))}${$.attr("data-entity-id", item.id)}${$.attr("data-state", item.state)}>`);
        if (interactive) {
          $$renderer2.push(`<!--[0--><button type="button"${$.attr("disabled", item.disabled, true)}${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({
            class: [s.cell(), "w-full", selected === item.id ? s.selected() : ""].join(" ")
          })))}><span${$.attr_class($.clsx(s.title()))}>${$.escape(item.label)}</span>`);
          StatusIndicator($$renderer2, { label: item.state, tone: item.tone });
          $$renderer2.push(`<!---->`);
          if (item.description) {
            $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.text()))}>${$.escape(item.description)}</span>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></button>`);
        } else {
          $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(s.cell()))}><span${$.attr_class($.clsx(s.title()))}>${$.escape(item.label)}</span>`);
          StatusIndicator($$renderer2, { label: item.state, tone: item.tone });
          $$renderer2.push(`<!---->`);
          if (item.description) {
            $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.text()))}>${$.escape(item.description)}</span>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></div>`);
        }
        $$renderer2.push(`<!--]--></li>`);
      }
      $$renderer2.push(`<!--]--></ul>`);
    } else {
      $$renderer2.push(`<!--[-1--><p${$.attr("aria-label", label)}${$.attr_class($.clsx(s.text()))}>${$.escape(emptyLabel)}</p>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  StateGrid as default
};
