BarChart[$.FILENAME] = "kits/data/src/BarChart.svelte";
import * as $ from "svelte/internal/server";
import { formatChartNumber } from "./chart.js";
import CompositeChart from "./CompositeChart.svelte-component.js";
import { barModel } from "./core/bar-chart.js";
function BarChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        data,
        series,
        sort = "input",
        category,
        hiddenSeries = [],
        expanded = false,
        activeX = null,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const model = $.derived(() => barModel(data, series, sort, rest.palette));
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        CompositeChart($$renderer3, $.spread_props([
          rest,
          {
            data: model().layers,
            formatX: model().formatX,
            get hiddenSeries() {
              return hiddenSeries;
            },
            set hiddenSeries($$value) {
              hiddenSeries = $$value;
              $$settled = false;
            },
            get expanded() {
              return expanded;
            },
            set expanded($$value) {
              expanded = $$value;
              $$settled = false;
            },
            get activeX() {
              return activeX;
            },
            set activeX($$value) {
              activeX = $$value;
              $$settled = false;
            }
          }
        ]));
        $$renderer3.push(`<!----> `);
        if (category) {
          $$renderer3.push(`<!--[0--><div${$.attr("aria-label", `${rest.label} categories`)} class="flex min-w-0 flex-wrap gap-[var(--reddb-spatial-gap-md)]">`);
          $.push_element($$renderer3, "div", 24, 14);
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(model().categories);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let item = each_array[$$index];
            $$renderer3.push(`<div class="min-w-0">`);
            $.push_element($$renderer3, "div", 24, 166);
            category($$renderer3, item);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <details class="text-caption">`);
        $.push_element($$renderer3, "details", 26, 0);
        $$renderer3.push(`<summary class="min-h-[var(--reddb-spatial-control-height-sm)] content-center focus-visible:outline-2 focus-visible:outline-focus">`);
        $.push_element($$renderer3, "summary", 26, 30);
        $$renderer3.push(`Explore data (${$.escape(model().categories.length)})</summary>`);
        $.pop_element();
        $$renderer3.push(` <div class="min-w-0 overflow-x-auto">`);
        $.push_element($$renderer3, "div", 27, 2);
        $$renderer3.push(`<table class="w-full text-start">`);
        $.push_element($$renderer3, "table", 27, 39);
        $$renderer3.push(`<caption class="sr-only">`);
        $.push_element($$renderer3, "caption", 27, 72);
        $$renderer3.push(`${$.escape(rest.label)} data</caption>`);
        $.pop_element();
        $$renderer3.push(`<thead>`);
        $.push_element($$renderer3, "thead", 27, 124);
        $$renderer3.push(`<tr>`);
        $.push_element($$renderer3, "tr", 27, 131);
        $$renderer3.push(`<th scope="col">`);
        $.push_element($$renderer3, "th", 27, 135);
        $$renderer3.push(`Category</th>`);
        $.pop_element();
        if (series?.length) {
          $$renderer3.push(`<!--[0--><!--[-->`);
          const each_array_1 = $.ensure_array_like(series);
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let item = each_array_1[$$index_1];
            $$renderer3.push(`<th scope="col">`);
            $.push_element($$renderer3, "th", 27, 216);
            $$renderer3.push(`${$.escape(item.label)}</th>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push(`<!--[-1--><th scope="col">`);
          $.push_element($$renderer3, "th", 27, 263);
          $$renderer3.push(`Value</th>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></tr>`);
        $.pop_element();
        $$renderer3.push(`</thead>`);
        $.pop_element();
        $$renderer3.push(`<tbody>`);
        $.push_element($$renderer3, "tbody", 27, 307);
        $$renderer3.push(`<!--[-->`);
        const each_array_2 = $.ensure_array_like(model().categories);
        for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
          let item = each_array_2[$$index_3];
          $$renderer3.push(`<tr>`);
          $.push_element($$renderer3, "tr", 27, 356);
          $$renderer3.push(`<th scope="row">`);
          $.push_element($$renderer3, "th", 27, 360);
          $$renderer3.push(`${$.escape(item.label)}</th>`);
          $.pop_element();
          if (series?.length) {
            $$renderer3.push(`<!--[0--><!--[-->`);
            const each_array_3 = $.ensure_array_like(series);
            for (let $$index_2 = 0, $$length2 = each_array_3.length; $$index_2 < $$length2; $$index_2++) {
              let contribution = each_array_3[$$index_2];
              $$renderer3.push(`<td>`);
              $.push_element($$renderer3, "td", 27, 461);
              $$renderer3.push(`${$.escape(item.values?.[contribution.id] == null ? "No sample" : (rest.primaryAxis?.format ?? formatChartNumber)(item.values[contribution.id]))}</td>`);
              $.pop_element();
            }
            $$renderer3.push(`<!--]-->`);
          } else {
            $$renderer3.push(`<!--[-1--><td>`);
            $.push_element($$renderer3, "td", 27, 619);
            $$renderer3.push(`${$.escape(item.value == null ? "No sample" : (rest.primaryAxis?.format ?? formatChartNumber)(item.value))}</td>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--></tr>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></tbody>`);
        $.pop_element();
        $$renderer3.push(`</table>`);
        $.pop_element();
        $$renderer3.push(`</div>`);
        $.pop_element();
        $$renderer3.push(`</details>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { hiddenSeries, expanded, activeX });
    },
    BarChart
  );
}
BarChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var BarChart_default = BarChart;
export {
  BarChart_default as default
};
