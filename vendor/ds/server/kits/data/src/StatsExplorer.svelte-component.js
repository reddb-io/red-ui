import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import KpiCard from "./KpiCard.svelte-component.js";
import Table from "./Table.svelte-component.js";
import { formatStatsMetric, statsGaugePercent } from "./stats-explorer.js";
import { statsExplorerClasses as styles } from "./stats-explorer.variants.js";
import { formatStatsMetric as formatStatsMetric2, statsGaugePercent as statsGaugePercent2 } from "./stats-explorer.js";
function StatsExplorer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    if (metrics.length === 0) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.content))}>${$.escape(emptyLabel)}</p>`);
    } else {
      $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.toolbar))}><button type="button"${$.attr_class($.clsx(quietControl({
        selected: mode === "kpi",
        class: "px-[var(--reddb-spatial-inset-sm)]"
      })))}${$.attr("aria-pressed", mode === "kpi")}>kpis</button> <button type="button"${$.attr_class($.clsx(quietControl({
        selected: mode === "gauge",
        class: "px-[var(--reddb-spatial-inset-sm)]"
      })))}${$.attr("aria-pressed", mode === "gauge")}>gauges</button> <button type="button"${$.attr_class($.clsx(quietControl({
        selected: mode === "table",
        class: "px-[var(--reddb-spatial-inset-sm)]"
      })))}${$.attr("aria-pressed", mode === "table")}>table</button> <span>${$.escape(metrics.length.toLocaleString())} metrics</span>`);
      if (context) {
        $$renderer2.push(`<!--[0--><span class="text-ink-muted">${$.escape(context)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div> `);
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
        $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))} role="region"${$.attr("aria-label", `${label} values`)} tabindex="0"><div${$.attr_class($.clsx(styles.grid))}><!--[-->`);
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
            $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.gauge))}><svg viewBox="0 0 120 70"${$.attr_class($.clsx(styles.svg))} role="img"${$.attr("aria-label", `${metric.label} gauge`)}><path d="M 15 60 A 45 45 0 0 1 105 60" fill="none" stroke="var(--reddb-color-muted)" stroke-width="10" stroke-linecap="round"></path><path d="M 15 60 A 45 45 0 0 1 105 60" fill="none" stroke="var(--reddb-color-foreground)" stroke-width="10" stroke-linecap="round" pathLength="100"${$.attr("stroke-dasharray", `${statsGaugePercent(metric.value, maximum())} 100`)}></path></svg> <p>${$.escape(metric.label)}: ${$.escape(formatStatsMetric(metric.value, metric.unit))}</p></div>`);
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></div></div>`);
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></section>`);
  });
}
export {
  StatsExplorer as default,
  formatStatsMetric2 as formatStatsMetric,
  statsGaugePercent2 as statsGaugePercent
};
