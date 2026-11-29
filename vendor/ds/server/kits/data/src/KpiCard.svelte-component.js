import * as $ from "svelte/internal/server";
import { kpiDeltaDirection, kpiDeltaSentiment, formatKpiDelta } from "./core/kpi-card.js";
import { kpiCard } from "./kpi-card.variants.js";
export * from "./core/kpi-card.js";
function KpiCard($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      value,
      delta,
      deltaSuffix = "%",
      deltaLabel = "versus previous period",
      description,
      polarity = "higher-is-better",
      tone = "neutral",
      sparkline,
      class: className = ""
    } = $$props;
    const direction = $.derived(() => delta == null ? void 0 : kpiDeltaDirection(delta));
    const sentiment = $.derived(() => delta == null ? void 0 : kpiDeltaSentiment(delta, polarity));
    const styles = $.derived(() => kpiCard({ tone, sentiment: sentiment(), trend: Boolean(sparkline) }));
    $$renderer2.push(`<section data-kpi-card=""${$.attr("data-tone", tone)}${$.attr("data-delta-direction", direction())}${$.attr("data-delta-sentiment", sentiment())}${$.attr("data-polarity", polarity)}${$.attr("aria-label", label)}${$.attr_class($.clsx(styles().root({ class: className })))}><div data-kpi-reading=""${$.attr_class($.clsx(styles().reading()))}><p data-kpi-label=""${$.attr_class($.clsx(styles().label()))}>${$.escape(label)}</p> <p data-kpi-value=""${$.attr_class($.clsx(styles().value()))}>${$.escape(value)}</p></div> `);
    if (delta != null || description) {
      $$renderer2.push(`<!--[0--><div data-kpi-details=""${$.attr_class($.clsx(styles().details()))}>`);
      if (delta != null) {
        $$renderer2.push(`<!--[0--><div data-kpi-context=""${$.attr_class($.clsx(styles().context()))}>`);
        if (delta != null) {
          $$renderer2.push(`<!--[0--><p data-kpi-delta=""${$.attr_class($.clsx(styles().delta()))}><span aria-hidden="true">${$.escape(direction() === "increase" ? "\u2191" : direction() === "decrease" ? "\u2193" : "\u2192")}</span><span data-kpi-change="">${$.escape(formatKpiDelta(delta, deltaSuffix))}</span> <span class="sr-only">${$.escape(deltaLabel)}</span></p>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <p data-kpi-comparison="" aria-hidden="true"${$.attr_class($.clsx(styles().description()))}>${$.escape(deltaLabel)}</p></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (description) {
        $$renderer2.push(`<!--[0--><p data-kpi-description=""${$.attr_class($.clsx([styles().description(), "col-span-full"]))}>${$.escape(description)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (sparkline) {
      $$renderer2.push(`<!--[0--><div data-kpi-sparkline=""${$.attr_class($.clsx(styles().sparkline()))}>`);
      sparkline($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section>`);
  });
}
export {
  KpiCard as default
};
