QueueView[$.FILENAME] = "kits/data/src/QueueView.svelte";
import * as $ from "svelte/internal/server";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { uniqueEntities } from "./operational.js";
import { operationalView } from "./operational.variants.js";
function QueueView($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<section data-queue-view=""${$.attr("aria-label", label)}${$.attr_class($.clsx(visual.root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 26, 0);
      $$renderer2.push(`<p${$.attr_class($.clsx(visual.title()))}>`);
      $.push_element($$renderer2, "p", 31, 2);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(` <ol${$.attr_class($.clsx(visual.queue()))}>`);
      $.push_element($$renderer2, "ol", 32, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(uniqueEntities(slots, "QueueView"));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let slot = each_array[$$index];
        $$renderer2.push(`<li${$.attr_class($.clsx(visual.queueSlot()))}${$.attr("data-slot-id", slot.id)}>`);
        $.push_element($$renderer2, "li", 33, 64);
        if (interactive && slot.item) {
          $$renderer2.push(`<!--[0--><button type="button"${$.attr_class($.clsx(quietControl({
            class: [
              visual.cell(),
              "w-full",
              selected === slot.item.id ? visual.selected() : ""
            ].join(" ")
          })))}${$.attr("aria-pressed", selected === slot.item.id)}${$.attr("disabled", slot.item.disabled, true)}>`);
          $.push_element($$renderer2, "button", 37, 38);
          $$renderer2.push(`<span${$.attr_class($.clsx(visual.text()))}>`);
          $.push_element($$renderer2, "span", 49, 13);
          $$renderer2.push(`${$.escape(slot.label)}</span>`);
          $.pop_element();
          $$renderer2.push(`<span${$.attr_class($.clsx(visual.title()))}>`);
          $.push_element($$renderer2, "span", 49, 60);
          $$renderer2.push(`${$.escape(slot.item.label)}</span>`);
          $.pop_element();
          StatusIndicator($$renderer2, { label: slot.item.state, tone: slot.item.tone });
          $$renderer2.push(`<!----></button>`);
          $.pop_element();
        } else {
          $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(visual.cell()))}>`);
          $.push_element($$renderer2, "div", 55, 18);
          $$renderer2.push(`<span${$.attr_class($.clsx(visual.text()))}>`);
          $.push_element($$renderer2, "span", 56, 12);
          $$renderer2.push(`${$.escape(slot.label)}</span>`);
          $.pop_element();
          $$renderer2.push(`<span${$.attr_class($.clsx(visual.title()))}>`);
          $.push_element($$renderer2, "span", 56, 59);
          $$renderer2.push(`${$.escape(slot.item?.label ?? emptyLabel)}</span>`);
          $.pop_element();
          if (slot.item) {
            $$renderer2.push("<!--[0-->");
            StatusIndicator($$renderer2, { label: slot.item.state, tone: slot.item.tone });
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ol>`);
      $.pop_element();
      $$renderer2.push(`</section>`);
      $.pop_element();
    },
    QueueView
  );
}
QueueView.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var QueueView_default = QueueView;
export {
  QueueView_default as default
};
