MetricStrip[$.FILENAME] = "kits/data/src/MetricStrip.svelte";
import * as $ from "svelte/internal/server";
import KpiCard from "./KpiCard.svelte-component.js";
import Sparkline from "./Sparkline.svelte-component.js";
import { uniqueEntities } from "./operational.js";
import { operationalView } from "./operational.variants.js";
function MetricStrip($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { label, items, class: className } = $$props;
      const s = operationalView();
      $$renderer2.push(`<div data-metric-strip="" role="group"${$.attr("aria-label", label)}${$.attr_class($.clsx(s.metrics({ class: className })))}>`);
      $.push_element($$renderer2, "div", 19, 0);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(uniqueEntities(items, "MetricStrip"));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let metric = each_array[$$index];
        if (metric.values?.length) {
          $$renderer2.push("<!--[0-->");
          {
            let sparkline = function($$renderer3) {
              $.validate_snippet_args($$renderer3);
              Sparkline($$renderer3, {
                values: metric.values ?? [],
                variant: metric.variant ?? "line",
                label: `${metric.label} trend`
              });
            };
            $.prevent_snippet_stringification(sparkline);
            KpiCard($$renderer2, {
              label: metric.label,
              value: metric.value,
              description: metric.description,
              delta: metric.delta,
              polarity: metric.polarity,
              sparkline,
              $$slots: { sparkline: true }
            });
          }
        } else {
          $$renderer2.push("<!--[-1-->");
          KpiCard($$renderer2, {
            label: metric.label,
            value: metric.value,
            description: metric.description,
            delta: metric.delta,
            polarity: metric.polarity
          });
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    MetricStrip
  );
}
MetricStrip.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var MetricStrip_default = MetricStrip;
export {
  MetricStrip_default as default
};
