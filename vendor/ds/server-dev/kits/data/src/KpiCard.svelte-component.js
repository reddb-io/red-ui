KpiCard[$.FILENAME] = "kits/data/src/KpiCard.svelte";
import * as $ from "svelte/internal/server";
import { kpiDeltaDirection, kpiDeltaSentiment, formatKpiDelta } from "./core/kpi-card.js";
import { kpiCard } from "./kpi-card.variants.js";
export * from "./core/kpi-card.js";
function KpiCard($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<section data-kpi-card=""${$.attr("data-tone", tone)}${$.attr("data-delta-direction", direction())}${$.attr("data-delta-sentiment", sentiment())}${$.attr("data-polarity", polarity)}${$.attr("aria-label", label)}${$.attr_class($.clsx(styles().root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 65, 0);
      $$renderer2.push(`<div data-kpi-reading=""${$.attr_class($.clsx(styles().reading()))}>`);
      $.push_element($$renderer2, "div", 74, 2);
      $$renderer2.push(`<p data-kpi-label=""${$.attr_class($.clsx(styles().label()))}>`);
      $.push_element($$renderer2, "p", 75, 4);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(` <p data-kpi-value=""${$.attr_class($.clsx(styles().value()))}>`);
      $.push_element($$renderer2, "p", 76, 4);
      $$renderer2.push(`${$.escape(value)}</p>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (delta != null || description) {
        $$renderer2.push(`<!--[0--><div data-kpi-details=""${$.attr_class($.clsx(styles().details()))}>`);
        $.push_element($$renderer2, "div", 80, 4);
        if (delta != null) {
          $$renderer2.push(`<!--[0--><div data-kpi-context=""${$.attr_class($.clsx(styles().context()))}>`);
          $.push_element($$renderer2, "div", 82, 8);
          if (delta != null) {
            $$renderer2.push(`<!--[0--><p data-kpi-delta=""${$.attr_class($.clsx(styles().delta()))}>`);
            $.push_element($$renderer2, "p", 84, 12);
            $$renderer2.push(`<span aria-hidden="true">`);
            $.push_element($$renderer2, "span", 85, 14);
            $$renderer2.push(`${$.escape(direction() === "increase" ? "\u2191" : direction() === "decrease" ? "\u2193" : "\u2192")}</span>`);
            $.pop_element();
            $$renderer2.push(`<span data-kpi-change="">`);
            $.push_element($$renderer2, "span", 91, 21);
            $$renderer2.push(`${$.escape(formatKpiDelta(delta, deltaSuffix))}</span>`);
            $.pop_element();
            $$renderer2.push(` <span class="sr-only">`);
            $.push_element($$renderer2, "span", 94, 14);
            $$renderer2.push(`${$.escape(deltaLabel)}</span>`);
            $.pop_element();
            $$renderer2.push(`</p>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> <p data-kpi-comparison="" aria-hidden="true"${$.attr_class($.clsx(styles().description()))}>`);
          $.push_element($$renderer2, "p", 97, 10);
          $$renderer2.push(`${$.escape(deltaLabel)}</p>`);
          $.pop_element();
          $$renderer2.push(`</div>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (description) {
          $$renderer2.push(`<!--[0--><p data-kpi-description=""${$.attr_class($.clsx([styles().description(), "col-span-full"]))}>`);
          $.push_element($$renderer2, "p", 108, 8);
          $$renderer2.push(`${$.escape(description)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (sparkline) {
        $$renderer2.push(`<!--[0--><div data-kpi-sparkline=""${$.attr_class($.clsx(styles().sparkline()))}>`);
        $.push_element($$renderer2, "div", 116, 4);
        sparkline($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    KpiCard
  );
}
KpiCard.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var KpiCard_default = KpiCard;
export {
  KpiCard_default as default
};
