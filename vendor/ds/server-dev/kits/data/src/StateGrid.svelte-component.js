StateGrid[$.FILENAME] = "kits/data/src/StateGrid.svelte";
import * as $ from "svelte/internal/server";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { uniqueEntities, stateCellWidth } from "./operational.js";
import { operationalView } from "./operational.variants.js";
function StateGrid($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 29, 0);
      if (cells().length) {
        $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", label)}${$.attr_class($.clsx(s.grid()))}${$.attr_style("", {
          "grid-template-columns": `repeat(auto-fit, minmax(min(100%, ${width()}ch), 1fr))`
        })}>`);
        $.push_element($$renderer2, "ul", 30, 20);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(cells());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let item = each_array[$$index];
          $$renderer2.push(`<li${$.attr_class($.clsx(s.stateItem()))}${$.attr("data-entity-id", item.id)}${$.attr("data-state", item.state)}>`);
          $.push_element($$renderer2, "li", 35, 37);
          if (interactive) {
            $$renderer2.push(`<!--[0--><button type="button"${$.attr("disabled", item.disabled, true)}${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({
              class: [s.cell(), "w-full", selected === item.id ? s.selected() : ""].join(" ")
            })))}>`);
            $.push_element($$renderer2, "button", 40, 27);
            $$renderer2.push(`<span${$.attr_class($.clsx(s.title()))}>`);
            $.push_element($$renderer2, "span", 52, 15);
            $$renderer2.push(`${$.escape(item.label)}</span>`);
            $.pop_element();
            StatusIndicator($$renderer2, { label: item.state, tone: item.tone });
            $$renderer2.push(`<!---->`);
            if (item.description) {
              $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.text()))}>`);
              $.push_element($$renderer2, "span", 55, 38);
              $$renderer2.push(`${$.escape(item.description)}</span>`);
              $.pop_element();
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]--></button>`);
            $.pop_element();
          } else {
            $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(s.cell()))}>`);
            $.push_element($$renderer2, "div", 58, 20);
            $$renderer2.push(`<span${$.attr_class($.clsx(s.title()))}>`);
            $.push_element($$renderer2, "span", 59, 14);
            $$renderer2.push(`${$.escape(item.label)}</span>`);
            $.pop_element();
            StatusIndicator($$renderer2, { label: item.state, tone: item.tone });
            $$renderer2.push(`<!---->`);
            if (item.description) {
              $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.text()))}>`);
              $.push_element($$renderer2, "span", 62, 38);
              $$renderer2.push(`${$.escape(item.description)}</span>`);
              $.pop_element();
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]--></div>`);
            $.pop_element();
          }
          $$renderer2.push(`<!--]--></li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></ul>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><p${$.attr("aria-label", label)}${$.attr_class($.clsx(s.text()))}>`);
        $.push_element($$renderer2, "p", 67, 16);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    StateGrid
  );
}
StateGrid.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var StateGrid_default = StateGrid;
export {
  StateGrid_default as default
};
