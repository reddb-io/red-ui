MetricChart[$.FILENAME] = "kits/data/src/MetricChart.svelte";
import * as $ from "svelte/internal/server";
import { Button, Dialog, Icon, quietControl } from "@reddb-io/design-system/base";
import TimeSeries from "./TimeSeries.svelte-component.js";
import Table from "./Table.svelte-component.js";
import { formatChartNumber } from "./chart.js";
import { timeSeriesDatasets } from "./time-series.js";
import { metricStatistics } from "./metric.js";
$.prevent_snippet_stringification(seriesCell);
function seriesCell($$renderer, { row, column, text }) {
  $.validate_snippet_args($$renderer);
  if (column.key === "label") {
    $$renderer.push(`<!--[0--><span class="inline-flex items-center gap-[var(--reddb-spatial-gap-sm)]">`);
    $.push_element($$renderer, "span", 49, 4);
    $$renderer.push(`<span aria-hidden="true" class="size-[var(--reddb-spatial-gap-md)] shrink-0 rounded-full"${$.attr_style("", { background: String(row.paint) })}>`);
    $.push_element($$renderer, "span", 50, 6);
    $$renderer.push(`</span>`);
    $.pop_element();
    $$renderer.push(`${$.escape(text)}</span>`);
    $.pop_element();
  } else {
    $$renderer.push(`<!--[-1-->${$.escape(text)}`);
  }
  $$renderer.push(`<!--]-->`);
}
function MetricChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        palette,
        label,
        data,
        timeRange,
        activeX = null,
        onactivexchange,
        layout = "roomy",
        readout = "auto",
        description,
        aggregate = "total",
        format = formatChartNumber,
        formatX,
        variant = "bar",
        curve = "smooth",
        presentation = "summary",
        size,
        height,
        detailHref,
        detailLabel = "Explore",
        expandable = true,
        expandIcon,
        expanded = false,
        onexpandedchange,
        hiddenSeries = [],
        onhiddenserieschange,
        class: className = ""
      } = $$props;
      const resolved = $.derived(() => timeSeriesDatasets(data, label, 1, palette));
      const statistics = $.derived(() => metricStatistics(resolved()));
      const observed = $.derived(() => statistics().filter((row) => row.count > 0));
      const headline = $.derived(() => observed().length ? aggregate === "average" ? observed().reduce((sum, row) => sum + (row.total ?? 0), 0) / observed().reduce((sum, row) => sum + row.count, 0) : observed().reduce((sum, row) => sum + (row[aggregate] ?? 0), 0) : null);
      const reading = (value) => typeof value === "number" ? format(value) : "No samples";
      const columns = $.derived(() => [
        { key: "label", header: "Series", sortable: true },
        {
          key: "min",
          header: "Min",
          sortable: true,
          align: "end",
          format: reading
        },
        {
          key: "max",
          header: "Max",
          sortable: true,
          align: "end",
          format: reading
        },
        {
          key: "average",
          header: "Average",
          sortable: true,
          align: "end",
          format: reading
        },
        {
          key: "total",
          header: "Total",
          sortable: true,
          align: "end",
          format: reading
        }
      ]);
      function toggle(id) {
        hiddenSeries = hiddenSeries.includes(id) ? hiddenSeries.filter((value) => value !== id) : [...hiddenSeries, id];
        onhiddenserieschange?.(hiddenSeries);
      }
      function openDetails() {
        expanded = true;
        onexpandedchange?.(true);
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<section data-metric-chart=""${$.attr("data-metric-presentation", presentation)}${$.attr("aria-label", label)}${$.attr_class(`flex min-w-0 flex-col gap-[var(--reddb-spatial-layout-gap-sm)] rounded-lg border border-muted bg-elevation-raised-surface p-[var(--reddb-spatial-inset-md)] text-foreground ${className}`)}>`);
        $.push_element($$renderer3, "section", 55, 0);
        $$renderer3.push(`<div class="flex min-w-0 items-start justify-between gap-[var(--reddb-spatial-gap-md)]">`);
        $.push_element($$renderer3, "div", 57, 2);
        $$renderer3.push(`<div class="min-w-0">`);
        $.push_element($$renderer3, "div", 58, 4);
        $$renderer3.push(`<p class="m-0 text-caption text-ink-muted">`);
        $.push_element($$renderer3, "p", 59, 6);
        $$renderer3.push(`${$.escape(label)}</p>`);
        $.pop_element();
        $$renderer3.push(` <p data-metric-value="" class="m-0 text-title tabular-nums">`);
        $.push_element($$renderer3, "p", 60, 6);
        $$renderer3.push(`${$.escape(reading(headline()))}</p>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (description) {
          $$renderer3.push(`<!--[0--><p class="m-0 text-caption text-ink-muted">`);
          $.push_element($$renderer3, "p", 61, 23);
          $$renderer3.push(`${$.escape(description)}</p>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer3.push(` <div class="flex shrink-0 items-center gap-[var(--reddb-spatial-gap-sm)]">`);
        $.push_element($$renderer3, "div", 63, 4);
        if (detailHref) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            href: detailHref,
            variant: "ghost",
            size: "sm",
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(detailLabel)}`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (expandable) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            variant: "ghost",
            size: "sm",
            "aria-label": `Expand ${label}`,
            title: `Expand ${label}`,
            onclick: openDetails,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              if (expandIcon) {
                $$renderer4.push("<!--[0-->");
                Icon($$renderer4, { icon: expandIcon, size: "sm" });
              } else {
                $$renderer4.push(`<!--[-1-->Expand`);
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer3.push(`</div>`);
        $.pop_element();
        $$renderer3.push(` `);
        TimeSeries($$renderer3, {
          palette,
          data,
          timeRange,
          onactivexchange,
          label,
          layout,
          readout,
          variant,
          curve,
          format,
          formatX,
          height,
          size: size ?? (presentation === "summary" ? "sm" : "md"),
          presentation: presentation === "summary" ? "minimal" : "full",
          interactive: presentation === "full",
          onhiddenserieschange,
          class: "p-0",
          get activeX() {
            return activeX;
          },
          set activeX($$value) {
            activeX = $$value;
            $$settled = false;
          },
          get hiddenSeries() {
            return hiddenSeries;
          },
          set hiddenSeries($$value) {
            hiddenSeries = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----> `);
        if (presentation === "summary") {
          $$renderer3.push(`<!--[0--><div data-metric-legend="" class="grid gap-[var(--reddb-spatial-gap-sm)]"${$.attr("aria-label", `${label} series`)}>`);
          $.push_element($$renderer3, "div", 72, 4);
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(statistics());
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let row = each_array[$$index];
            $$renderer3.push(`<button type="button"${$.attr("aria-pressed", !hiddenSeries.includes(row.id))}${$.attr("data-metric-series", row.id)}${$.attr_class($.clsx(quietControl({
              ink: "foreground",
              class: "flex min-w-0 min-h-[var(--reddb-spatial-control-height-sm)] items-center gap-[var(--reddb-spatial-gap-md)] rounded-md text-caption"
            })))}>`);
            $.push_element($$renderer3, "button", 74, 8);
            $$renderer3.push(`<span aria-hidden="true"${$.attr_class(`size-[var(--reddb-spatial-gap-md)] shrink-0 rounded-full border border-current ${hiddenSeries.includes(row.id) ? "bg-transparent" : "bg-current"}`)}${$.attr_style("", { color: row.paint })}>`);
            $.push_element($$renderer3, "span", 77, 10);
            $$renderer3.push(`</span>`);
            $.pop_element();
            $$renderer3.push(` <span${$.attr_class(`min-w-0 flex-1 text-start ${hiddenSeries.includes(row.id) ? "text-ink-muted" : ""}`)}>`);
            $.push_element($$renderer3, "span", 78, 10);
            $$renderer3.push(`${$.escape(row.label)}</span>`);
            $.pop_element();
            $$renderer3.push(` <span class="shrink-0 text-ink-muted tabular-nums">`);
            $.push_element($$renderer3, "span", 79, 10);
            $$renderer3.push(`${$.escape(reading(row[aggregate]))}</span>`);
            $.pop_element();
            $$renderer3.push(`</button>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--> `);
          if (statistics().length === 0) {
            $$renderer3.push(`<!--[0--><p class="m-0 text-caption text-ink-muted">`);
            $.push_element($$renderer3, "p", 82, 35);
            $$renderer3.push(`No samples in this period.</p>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          if (statistics().length > 0 && statistics().every((row) => hiddenSeries.includes(row.id))) {
            $$renderer3.push(`<!--[0--><p class="m-0 text-caption text-ink-muted">`);
            $.push_element($$renderer3, "p", 83, 91);
            $$renderer3.push(`All series hidden. Use the legend to restore them.</p>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></section>`);
        $.pop_element();
        $$renderer3.push(` `);
        Dialog($$renderer3, {
          title: label,
          description,
          size: "xl",
          onopenchange: onexpandedchange,
          get open() {
            return expanded;
          },
          set open($$value) {
            expanded = $$value;
            $$settled = false;
          },
          children: $.prevent_snippet_stringification(($$renderer4) => {
            if (expanded) {
              $$renderer4.push(`<!--[0--><div data-metric-detail="" class="grid min-w-0 gap-[var(--reddb-spatial-layout-gap-md)]">`);
              $.push_element($$renderer4, "div", 90, 4);
              TimeSeries($$renderer4, {
                palette,
                data,
                timeRange,
                onactivexchange,
                label,
                layout,
                readout,
                variant,
                curve,
                format,
                formatX,
                size: "lg",
                onhiddenserieschange,
                get activeX() {
                  return activeX;
                },
                set activeX($$value) {
                  activeX = $$value;
                  $$settled = false;
                },
                get hiddenSeries() {
                  return hiddenSeries;
                },
                set hiddenSeries($$value) {
                  hiddenSeries = $$value;
                  $$settled = false;
                }
              });
              $$renderer4.push(`<!----> `);
              Table($$renderer4, {
                caption: `${label}: observed sample statistics`,
                columns: columns(),
                rows: statistics(),
                rowKey: "id",
                cell: seriesCell
              });
              $$renderer4.push(`<!----></div>`);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!---->`);
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { activeX, expanded, hiddenSeries });
    },
    MetricChart
  );
}
MetricChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var MetricChart_default = MetricChart;
export {
  MetricChart_default as default
};
