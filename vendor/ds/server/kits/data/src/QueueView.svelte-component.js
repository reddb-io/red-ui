import * as $ from "svelte/internal/server";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { uniqueEntities } from "./operational.js";
import { operationalView } from "./operational.variants.js";
function QueueView($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      slots,
      selected = null,
      interactive = false,
      onselectedchange,
      emptyLabel = "Empty slot",
      class: className
    } = $$props;
    const visual = operationalView();
    $$renderer2.push(`<section data-queue-view=""${$.attr("aria-label", label)}${$.attr_class($.clsx(visual.root({ class: className })))}><p${$.attr_class($.clsx(visual.title()))}>${$.escape(label)}</p> <ol${$.attr_class($.clsx(visual.queue()))}><!--[-->`);
    const each_array = $.ensure_array_like(uniqueEntities(slots, "QueueView"));
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let slot = each_array[$$index];
      $$renderer2.push(`<li${$.attr_class($.clsx(visual.queueSlot()))}${$.attr("data-slot-id", slot.id)}>`);
      if (interactive && slot.item) {
        $$renderer2.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({
          class: [
            visual.cell(),
            "w-full",
            selected === slot.item.id ? visual.selected() : ""
          ].join(" ")
        })))}${$.attr("aria-pressed", selected === slot.item.id)}${$.attr("disabled", slot.item.disabled, true)}><span${$.attr_class($.clsx(visual.text()))}>${$.escape(slot.label)}</span><span${$.attr_class($.clsx(visual.title()))}>${$.escape(slot.item.label)}</span>`);
        StatusIndicator($$renderer2, { label: slot.item.state, tone: slot.item.tone });
        $$renderer2.push(`<!----></button>`);
      } else {
        $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(visual.cell()))}><span${$.attr_class($.clsx(visual.text()))}>${$.escape(slot.label)}</span><span${$.attr_class($.clsx(visual.title()))}>${$.escape(slot.item?.label ?? emptyLabel)}</span>`);
        if (slot.item) {
          $$renderer2.push("<!--[0-->");
          StatusIndicator($$renderer2, { label: slot.item.state, tone: slot.item.tone });
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ol></section>`);
  });
}
export {
  QueueView as default
};
