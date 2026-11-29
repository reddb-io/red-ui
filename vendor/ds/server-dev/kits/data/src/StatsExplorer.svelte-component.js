StatsExplorer[$.FILENAME] = "kits/data/src/StatsExplorer.svelte";
import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import KpiCard from "./KpiCard.svelte-component.js";
import Table from "./Table.svelte-component.js";
import { formatStatsMetric, statsGaugePercent } from "./stats-explorer.js";
import { statsExplorerClasses as styles } from "./stats-explorer.variants.js";
import { formatStatsMetric as formatStatsMetric2, statsGaugePercent as statsGaugePercent2 } from "./stats-explorer.js";
function StatsExplorer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        metrics,
        context,
        emptyLabel = "No numeric statistics in this result.",
        class: className = ""
      } = $$props;
      let mode = "kpi";
      const columns = [
        { key: "label", header: "Metric" },
        { key: "value", header: "Value", align: "end" },
        { key: "unit", header: "Unit" }
      ];
      const rows = $.derived(() => metrics.map((metric, id) => ({
        id,
        label: metric.label,
        value: metric.value.toLocaleString(),
        unit: metric.unit || "-"
      })));
      const maximum = $.derived(() => metrics.reduce((max, metric) => Math.max(max, Math.abs(metric.value)), 1));
      $$renderer2.push(`<section data-stats-explorer=""${$.attr("aria-label", label)}${$.attr_class(`${styles.root} ${className}`)}>`);
      $.push_element($$renderer2, "section", 23, 0);
      if (metrics.length === 0) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.content))}>`);
        $.push_element($$renderer2, "p", 24, 28);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.toolbar))}>`);
        $.push_element($$renderer2, "div", 25, 4);
        $$renderer2.push(`<button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === "kpi",
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === "kpi")}>`);
        $.push_element($$renderer2, "button", 26, 6);
        $$renderer2.push(`kpis</button>`);
        $.pop_element();
        $$renderer2.push(` <button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === "gauge",
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === "gauge")}>`);
        $.push_element($$renderer2, "button", 27, 6);
        $$renderer2.push(`gauges</button>`);
        $.pop_element();
        $$renderer2.push(` <button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === "table",
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === "table")}>`);
        $.push_element($$renderer2, "button", 28, 6);
        $$renderer2.push(`table</button>`);
        $.pop_element();
        $$renderer2.push(` <span>`);
        $.push_element($$renderer2, "span", 29, 6);
        $$renderer2.push(`${$.escape(metrics.length.toLocaleString())} metrics</span>`);
        $.pop_element();
        if (context) {
          $$renderer2.push(`<!--[0--><span class="text-ink-muted">`);
          $.push_element($$renderer2, "span", 29, 73);
          $$renderer2.push(`${$.escape(context)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (mode === "table") {
          $$renderer2.push("<!--[0-->");
          Table($$renderer2, {
            caption: label,
            captionHidden: true,
            columns,
            rows: rows(),
            rowKey: "id",
            pageSize: Math.max(1, rows().length),
            columnVisibility: false
          });
        } else {
          $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))} role="region"${$.attr("aria-label", `${label} values`)} tabindex="0">`);
          $.push_element($$renderer2, "div", 35, 6);
          $$renderer2.push(`<div${$.attr_class($.clsx(styles.grid))}>`);
          $.push_element($$renderer2, "div", 35, 92);
          $$renderer2.push(`<!--[-->`);
          const each_array = $.ensure_array_like(metrics);
          for (let index = 0, $$length = each_array.length; index < $$length; index++) {
            let metric = each_array[index];
            if (mode === "kpi") {
              $$renderer2.push("<!--[0-->");
              KpiCard($$renderer2, {
                label: metric.label,
                value: formatStatsMetric(metric.value, metric.unit)
              });
            } else {
              $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.gauge))}>`);
              $.push_element($$renderer2, "div", 38, 12);
              $$renderer2.push(`<svg viewBox="0 0 120 70"${$.attr_class($.clsx(styles.svg))} role="img"${$.attr("aria-label", `${metric.label} gauge`)}>`);
              $.push_element($$renderer2, "svg", 39, 14);
              $$renderer2.push(`<path d="M 15 60 A 45 45 0 0 1 105 60" fill="none" stroke="var(--reddb-color-muted)" stroke-width="10" stroke-linecap="round">`);
              $.push_element($$renderer2, "path", 40, 16);
              $$renderer2.push(`</path>`);
              $.pop_element();
              $$renderer2.push(`<path d="M 15 60 A 45 45 0 0 1 105 60" fill="none" stroke="var(--reddb-color-foreground)" stroke-width="10" stroke-linecap="round" pathLength="100"${$.attr("stroke-dasharray", `${statsGaugePercent(metric.value, maximum())} 100`)}>`);
              $.push_element($$renderer2, "path", 41, 16);
              $$renderer2.push(`</path>`);
              $.pop_element();
              $$renderer2.push(`</svg>`);
              $.pop_element();
              $$renderer2.push(` <p>`);
              $.push_element($$renderer2, "p", 43, 14);
              $$renderer2.push(`${$.escape(metric.label)}: ${$.escape(formatStatsMetric(metric.value, metric.unit))}</p>`);
              $.pop_element();
              $$renderer2.push(`</div>`);
              $.pop_element();
            }
            $$renderer2.push(`<!--]-->`);
          }
          $$renderer2.push(`<!--]--></div>`);
          $.pop_element();
          $$renderer2.push(`</div>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    StatsExplorer
  );
}
StatsExplorer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var StatsExplorer_default = StatsExplorer;
export {
  StatsExplorer_default as default,
  formatStatsMetric2 as formatStatsMetric,
  statsGaugePercent2 as statsGaugePercent
};
