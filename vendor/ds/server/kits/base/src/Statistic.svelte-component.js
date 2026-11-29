import * as $ from "svelte/internal/server";
import DescriptionList from "./DescriptionList.svelte-component.js";
import { statistic } from "./statistic.variants.js";
import { valuePresentation } from "./core/operational-motion.js";
function Statistic($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    function detail($$renderer3) {
      $$renderer3.push(`<span${$.attr_class($.clsx(slots().detail()))}><data data-statistic-value=""${$.attr("value", String(value))}${$.attr_class($.clsx(slots().value()))}>${$.escape(formatted())}</data> `);
      if (description !== void 0) {
        $$renderer3.push(`<!--[0--><span data-statistic-description=""${$.attr_class($.clsx(slots().description()))}>${$.escape(description)}</span>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></span>`);
    }
    DescriptionList($$renderer2, $.spread_props([
      rest,
      {
        "data-statistic": true,
        items: [{ term: label, detail }],
        class: slots().root({ class: className })
      }
    ]));
  });
}
export {
  Statistic as default
};
