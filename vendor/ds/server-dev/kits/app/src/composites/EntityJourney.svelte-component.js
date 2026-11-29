EntityJourney[$.FILENAME] = "kits/app/src/composites/EntityJourney.svelte";
import * as $ from "svelte/internal/server";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { journeyStages } from "../core/entity-journey.js";
import { entityJourney } from "../entity-journey.variants.js";
function EntityJourney($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<div data-entity-journey=""${$.attr_class($.clsx(s.root({ class: className })))}>`);
      $.push_element($$renderer2, "div", 26, 0);
      $$renderer2.push(`<ol${$.attr("aria-label", label)}${$.attr_class($.clsx(s.list()))}>`);
      $.push_element($$renderer2, "ol", 27, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(stages());
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let content = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          $$renderer3.push(`<span aria-hidden="true"${$.attr_class($.clsx(s.marker({ state: item.state })))}>`);
          $.push_element($$renderer3, "span", 36, 10);
          $$renderer3.push(`${$.escape(index + 1)}</span>`);
          $.pop_element();
          $$renderer3.push(` <span${$.attr_class($.clsx(s.body()))}>`);
          $.push_element($$renderer3, "span", 39, 10);
          $$renderer3.push(`<span${$.attr_class($.clsx(s.label()))}>`);
          $.push_element($$renderer3, "span", 40, 13);
          $$renderer3.push(`${$.escape(item.label)}</span>`);
          $.pop_element();
          StatusIndicator($$renderer3, { label: item.stateLabel, tone: item.tone });
          $$renderer3.push(`<!----><span${$.attr_class($.clsx(s.note()))}>`);
          $.push_element($$renderer3, "span", 43, 14);
          $$renderer3.push(`${$.escape(item.description ?? "")}</span>`);
          $.pop_element();
          $$renderer3.push(`<span${$.attr_class($.clsx(s.elapsed()))}>`);
          $.push_element($$renderer3, "span", 43, 68);
          $$renderer3.push(`${$.escape(item.elapsed ?? "")}</span>`);
          $.pop_element();
          $$renderer3.push(`</span>`);
          $.pop_element();
        };
        let item = each_array[index];
        $.prevent_snippet_stringification(content);
        $$renderer2.push(`<li${$.attr_class($.clsx(s.stage()))}${$.attr("data-journey-stage", item.id)}${$.attr("data-state", item.state)}${$.attr("aria-current", item.state === "current" ? "step" : void 0)}>`);
        $.push_element($$renderer2, "li", 29, 6);
        if (onselectedchange) {
          $$renderer2.push(`<!--[0--><button type="button"${$.attr("aria-pressed", selected === item.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: s.item() })))}>`);
          $.push_element($$renderer2, "button", 48, 30);
          content($$renderer2);
          $$renderer2.push(`<!----></button>`);
          $.pop_element();
        } else {
          $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(s.item()))}>`);
          $.push_element($$renderer2, "div", 55, 15);
          content($$renderer2);
          $$renderer2.push(`<!----></div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ol>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (!stages().length) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.note()))}>`);
        $.push_element($$renderer2, "p", 59, 22);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    EntityJourney
  );
}
EntityJourney.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var EntityJourney_default = EntityJourney;
export {
  EntityJourney_default as default
};
