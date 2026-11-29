Statistic[$.FILENAME] = "kits/base/src/Statistic.svelte";
import * as $ from "svelte/internal/server";
import DescriptionList from "./DescriptionList.svelte-component.js";
import { statistic } from "./statistic.variants.js";
import { valuePresentation } from "./core/operational-motion.js";
function Statistic($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        value,
        formatValue = String,
        description,
        animate = false,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(statistic);
      const formatted = $.derived(() => formatValue(value));
      function feedback(node, initial) {
        const p = valuePresentation(node);
        p.update(initial.value, initial.enabled);
        return {
          update(next) {
            p.update(next.value, next.enabled);
          },
          destroy() {
            p.destroy();
          }
        };
      }
      $.prevent_snippet_stringification(detail);
      function detail($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<span${$.attr_class($.clsx(slots().detail()))}>`);
        $.push_element($$renderer3, "span", 54, 2);
        $$renderer3.push(`<data data-statistic-value=""${$.attr("value", String(value))}${$.attr_class($.clsx(slots().value()))}>`);
        $.push_element($$renderer3, "data", 55, 4);
        $$renderer3.push(`${$.escape(formatted())}</data>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (description !== void 0) {
          $$renderer3.push(`<!--[0--><span data-statistic-description=""${$.attr_class($.clsx(slots().description()))}>`);
          $.push_element($$renderer3, "span", 62, 6);
          $$renderer3.push(`${$.escape(description)}</span>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></span>`);
        $.pop_element();
      }
      DescriptionList($$renderer2, $.spread_props([
        rest,
        {
          "data-statistic": true,
          items: [{ term: label, detail }],
          class: slots().root({ class: className })
        }
      ]));
    },
    Statistic
  );
}
Statistic.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Statistic_default = Statistic;
export {
  Statistic_default as default
};
