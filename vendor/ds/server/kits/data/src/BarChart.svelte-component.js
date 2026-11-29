import * as $ from "svelte/internal/server";
import { formatChartNumber } from "./chart.js";
import CompositeChart from "./CompositeChart.svelte-component.js";
import { barModel } from "./core/bar-chart.js";
function BarChart($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
        $$renderer3.push(`<!--[0--><div${$.attr("aria-label", `${rest.label} categories`)} class="flex min-w-0 flex-wrap gap-[var(--reddb-spatial-gap-md)]"><!--[-->`);
        const each_array = $.ensure_array_like(model().categories);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let item = each_array[$$index];
          $$renderer3.push(`<div class="min-w-0">`);
          category($$renderer3, item);
          $$renderer3.push(`<!----></div>`);
        }
        $$renderer3.push(`<!--]--></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <details class="text-caption"><summary class="min-h-[var(--reddb-spatial-control-height-sm)] content-center focus-visible:outline-2 focus-visible:outline-focus">Explore data (${$.escape(model().categories.length)})</summary> <div class="min-w-0 overflow-x-auto"><table class="w-full text-start"><caption class="sr-only">${$.escape(rest.label)} data</caption><thead><tr><th scope="col">Category</th>`);
      if (series?.length) {
        $$renderer3.push(`<!--[0--><!--[-->`);
        const each_array_1 = $.ensure_array_like(series);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let item = each_array_1[$$index_1];
          $$renderer3.push(`<th scope="col">${$.escape(item.label)}</th>`);
        }
        $$renderer3.push(`<!--]-->`);
      } else {
        $$renderer3.push(`<!--[-1--><th scope="col">Value</th>`);
      }
      $$renderer3.push(`<!--]--></tr></thead><tbody><!--[-->`);
      const each_array_2 = $.ensure_array_like(model().categories);
      for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
        let item = each_array_2[$$index_3];
        $$renderer3.push(`<tr><th scope="row">${$.escape(item.label)}</th>`);
        if (series?.length) {
          $$renderer3.push(`<!--[0--><!--[-->`);
          const each_array_3 = $.ensure_array_like(series);
          for (let $$index_2 = 0, $$length2 = each_array_3.length; $$index_2 < $$length2; $$index_2++) {
            let contribution = each_array_3[$$index_2];
            $$renderer3.push(`<td>${$.escape(item.values?.[contribution.id] == null ? "No sample" : (rest.primaryAxis?.format ?? formatChartNumber)(item.values[contribution.id]))}</td>`);
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push(`<!--[-1--><td>${$.escape(item.value == null ? "No sample" : (rest.primaryAxis?.format ?? formatChartNumber)(item.value))}</td>`);
        }
        $$renderer3.push(`<!--]--></tr>`);
      }
      $$renderer3.push(`<!--]--></tbody></table></div></details>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    $.bind_props($$props, { hiddenSeries, expanded, activeX });
  });
}
export {
  BarChart as default
};
