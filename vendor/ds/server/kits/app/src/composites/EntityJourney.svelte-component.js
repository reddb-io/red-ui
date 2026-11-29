import * as $ from "svelte/internal/server";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { journeyStages } from "../core/entity-journey.js";
import { entityJourney } from "../entity-journey.variants.js";
function EntityJourney($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      items,
      selected = null,
      onselectedchange,
      emptyLabel = "No stages observed",
      class: className
    } = $$props;
    const s = entityJourney();
    const stages = $.derived(() => journeyStages(items));
    $$renderer2.push(`<div data-entity-journey=""${$.attr_class($.clsx(s.root({ class: className })))}><ol${$.attr("aria-label", label)}${$.attr_class($.clsx(s.list()))}><!--[-->`);
    const each_array = $.ensure_array_like(stages());
    for (let index = 0, $$length = each_array.length; index < $$length; index++) {
      let content = function($$renderer3) {
        $$renderer3.push(`<span aria-hidden="true"${$.attr_class($.clsx(s.marker({ state: item.state })))}>${$.escape(index + 1)}</span> <span${$.attr_class($.clsx(s.body()))}><span${$.attr_class($.clsx(s.label()))}>${$.escape(item.label)}</span>`);
        StatusIndicator($$renderer3, { label: item.stateLabel, tone: item.tone });
        $$renderer3.push(`<!----><span${$.attr_class($.clsx(s.note()))}>${$.escape(item.description ?? "")}</span><span${$.attr_class($.clsx(s.elapsed()))}>${$.escape(item.elapsed ?? "")}</span></span>`);
      };
      let item = each_array[index];
      $$renderer2.push(`<li${$.attr_class($.clsx(s.stage()))}${$.attr("data-journey-stage", item.id)}${$.attr("data-state", item.state)}${$.attr("aria-current", item.state === "current" ? "step" : void 0)}>`);
      if (onselectedchange) {
        $$renderer2.push(`<!--[0--><button type="button"${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: s.item() })))}>`);
        content($$renderer2);
        $$renderer2.push(`<!----></button>`);
      } else {
        $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(s.item()))}>`);
        content($$renderer2);
        $$renderer2.push(`<!----></div>`);
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ol> `);
    if (!stages().length) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.note()))}>${$.escape(emptyLabel)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  EntityJourney as default
};
