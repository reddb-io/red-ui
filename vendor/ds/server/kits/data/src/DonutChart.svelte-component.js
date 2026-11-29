import * as $ from "svelte/internal/server";
import { Button, Dialog, quietControl } from "@reddb-io/design-system/base";
import { circularModel } from "./core/circular-chart.js";
import { number } from "./visualization.js";
import { compositeChart } from "./composite-chart.variants.js";
import { circularChart } from "./circular-chart.variants.js";
import { chartHeightStyle } from "./chart-layout.variants.js";
import Plot from "./internal/CircularPlot.svelte-component.js";
function DonutChart($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      data,
      label,
      description,
      palette,
      selected = null,
      interactive = true,
      format = number,
      legend = "compact",
      labels = "none",
      layout = "roomy",
      size,
      height,
      expandable = true,
      expanded = false,
      thickness = 0.25,
      center,
      onselectedchange,
      onexpandedchange,
      class: className
    } = $$props;
    const styles = circularChart();
    const model = $.derived(() => circularModel(data, thickness, selected, palette));
    function choose(id) {
      selected = selected === id ? null : id;
      onselectedchange?.(selected);
    }
    function expand() {
      expanded = true;
      onexpandedchange?.(true);
    }
    function plot($$renderer3, fill = false) {
      Plot($$renderer3, {
        data,
        label,
        selected,
        palette,
        labels,
        format,
        thickness,
        center,
        height: fill ? "100%" : chartHeightStyle(layout, 10, size, height) ?? "100%",
        onselect: interactive ? choose : void 0
      });
    }
    function legendContent($$renderer3) {
      if (legend === "compact") {
        $$renderer3.push(`<!--[0--><div${$.attr("aria-label", `${label} groups`)}${$.attr_class($.clsx(styles.legend()))}><!--[-->`);
        const each_array = $.ensure_array_like(model().slices);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let slice = each_array[$$index];
          $$renderer3.push(`<button type="button"${$.attr("disabled", !interactive, true)}${$.attr("aria-pressed", selected === slice.id)}${$.attr("data-circular-legend", slice.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: styles.item() })))}><span aria-hidden="true"${$.attr_class($.clsx(styles.swatch()))}${$.attr_style("", { background: slice.paint })}></span>${$.escape(slice.label)} <span class="tabular-nums">${$.escape(format(slice.value))}</span></button>`);
        }
        $$renderer3.push(`<!--]--></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]-->`);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<figure data-circular-chart="DonutChart"${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({
        class: `${height === "fill" ? "h-full" : ""} ${className ?? ""}`
      })))}><figcaption${$.attr_class($.clsx(styles.toolbar()))}><div><p class="text-caption font-medium">${$.escape(label)}</p>`);
      if (description) {
        $$renderer3.push(`<!--[0--><p class="text-caption text-ink-muted">${$.escape(description)}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div>`);
      if (expandable && interactive) {
        $$renderer3.push("<!--[0-->");
        Button($$renderer3, {
          size: "sm",
          variant: "ghost",
          onclick: expand,
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Maximize`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></figcaption> `);
      plot($$renderer3);
      $$renderer3.push(`<!---->`);
      legendContent($$renderer3);
      $$renderer3.push(`<!----> <details class="text-caption"><summary>Explore data (${$.escape(data.length)})</summary><table class="w-full text-start"><caption class="sr-only">${$.escape(label)} data</caption><thead><tr><th scope="col">Item</th><th scope="col">Value</th><th scope="col">Share</th></tr></thead><tbody><!--[-->`);
      const each_array_1 = $.ensure_array_like(model().slices);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let slice = each_array_1[$$index_1];
        $$renderer3.push(`<tr><th scope="row">${$.escape(slice.label)}</th><td>${$.escape(format(slice.value))}</td><td>${$.escape((slice.fraction * 100).toFixed(1))}%</td></tr>`);
      }
      $$renderer3.push(`<!--]--></tbody></table></details></figure> `);
      {
        let header = function($$renderer4, { close }) {
          $$renderer4.push(`<div${$.attr_class($.clsx(compositeChart().header()))}><span class="text-caption font-medium">${$.escape(label)}</span>`);
          Button($$renderer4, {
            size: "sm",
            variant: "ghost",
            onclick: close,
            children: ($$renderer5) => {
              $$renderer5.push(`<!---->Restore`);
            },
            $$slots: { default: true }
          });
          $$renderer4.push(`<!----></div>`);
        };
        Dialog($$renderer3, {
          title: label,
          size: "xl",
          onopenchange: onexpandedchange,
          class: compositeChart().dialog(),
          get open() {
            return expanded;
          },
          set open($$value) {
            expanded = $$value;
            $$settled = false;
          },
          header,
          children: ($$renderer4) => {
            if (expanded) {
              $$renderer4.push(`<!--[0--><div class="flex h-full min-h-0 flex-col">`);
              plot($$renderer4, true);
              $$renderer4.push(`<!---->`);
              legendContent($$renderer4);
              $$renderer4.push(`<!----></div>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { header: true, default: true }
        });
      }
      $$renderer3.push(`<!---->`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    $.bind_props($$props, { selected, expanded });
  });
}
export {
  DonutChart as default
};
