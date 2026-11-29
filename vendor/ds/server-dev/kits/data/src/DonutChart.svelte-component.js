DonutChart[$.FILENAME] = "kits/data/src/DonutChart.svelte";
import * as $ from "svelte/internal/server";
import { Button, Dialog, quietControl } from "@reddb-io/design-system/base";
import { circularModel } from "./core/circular-chart.js";
import { number } from "./visualization.js";
import { compositeChart } from "./composite-chart.variants.js";
import { circularChart } from "./circular-chart.variants.js";
import { chartHeightStyle } from "./chart-layout.variants.js";
import Plot from "./internal/CircularPlot.svelte-component.js";
function DonutChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
        $.validate_snippet_args($$renderer3);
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
        $.validate_snippet_args($$renderer3);
        if (legend === "compact") {
          $$renderer3.push(`<!--[0--><div${$.attr("aria-label", `${label} groups`)}${$.attr_class($.clsx(styles.legend()))}>`);
          $.push_element($$renderer3, "div", 33, 28);
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(model().slices);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let slice = each_array[$$index];
            $$renderer3.push(`<button type="button"${$.attr("disabled", !interactive, true)}${$.attr("aria-pressed", selected === slice.id)}${$.attr("data-circular-legend", slice.id)}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: styles.item() })))}>`);
            $.push_element($$renderer3, "button", 35, 6);
            $$renderer3.push(`<span aria-hidden="true"${$.attr_class($.clsx(styles.swatch()))}${$.attr_style("", { background: slice.paint })}>`);
            $.push_element($$renderer3, "span", 36, 8);
            $$renderer3.push(`</span>`);
            $.pop_element();
            $$renderer3.push(`${$.escape(slice.label)} <span class="tabular-nums">`);
            $.push_element($$renderer3, "span", 36, 109);
            $$renderer3.push(`${$.escape(format(slice.value))}</span>`);
            $.pop_element();
            $$renderer3.push(`</button>`);
            $.pop_element();
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $.prevent_snippet_stringification(plot);
        $.prevent_snippet_stringification(legendContent);
        $$renderer3.push(`<figure data-circular-chart="DonutChart"${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({
          class: `${height === "fill" ? "h-full" : ""} ${className ?? ""}`
        })))}>`);
        $.push_element($$renderer3, "figure", 41, 0);
        $$renderer3.push(`<figcaption${$.attr_class($.clsx(styles.toolbar()))}>`);
        $.push_element($$renderer3, "figcaption", 42, 2);
        $$renderer3.push(`<div>`);
        $.push_element($$renderer3, "div", 42, 39);
        $$renderer3.push(`<p class="text-caption font-medium">`);
        $.push_element($$renderer3, "p", 42, 44);
        $$renderer3.push(`${$.escape(label)}</p>`);
        $.pop_element();
        if (description) {
          $$renderer3.push(`<!--[0--><p class="text-caption text-ink-muted">`);
          $.push_element($$renderer3, "p", 42, 108);
          $$renderer3.push(`${$.escape(description)}</p>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
        if (expandable && interactive) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            size: "sm",
            variant: "ghost",
            onclick: expand,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->Maximize`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></figcaption>`);
        $.pop_element();
        $$renderer3.push(` `);
        plot($$renderer3);
        $$renderer3.push(`<!---->`);
        legendContent($$renderer3);
        $$renderer3.push(`<!----> <details class="text-caption">`);
        $.push_element($$renderer3, "details", 44, 2);
        $$renderer3.push(`<summary>`);
        $.push_element($$renderer3, "summary", 44, 32);
        $$renderer3.push(`Explore data (${$.escape(data.length)})</summary>`);
        $.pop_element();
        $$renderer3.push(`<table class="w-full text-start">`);
        $.push_element($$renderer3, "table", 44, 79);
        $$renderer3.push(`<caption class="sr-only">`);
        $.push_element($$renderer3, "caption", 44, 112);
        $$renderer3.push(`${$.escape(label)} data</caption>`);
        $.pop_element();
        $$renderer3.push(`<thead>`);
        $.push_element($$renderer3, "thead", 44, 159);
        $$renderer3.push(`<tr>`);
        $.push_element($$renderer3, "tr", 44, 166);
        $$renderer3.push(`<th scope="col">`);
        $.push_element($$renderer3, "th", 44, 170);
        $$renderer3.push(`Item</th>`);
        $.pop_element();
        $$renderer3.push(`<th scope="col">`);
        $.push_element($$renderer3, "th", 44, 195);
        $$renderer3.push(`Value</th>`);
        $.pop_element();
        $$renderer3.push(`<th scope="col">`);
        $.push_element($$renderer3, "th", 44, 221);
        $$renderer3.push(`Share</th>`);
        $.pop_element();
        $$renderer3.push(`</tr>`);
        $.pop_element();
        $$renderer3.push(`</thead>`);
        $.pop_element();
        $$renderer3.push(`<tbody>`);
        $.push_element($$renderer3, "tbody", 44, 260);
        $$renderer3.push(`<!--[-->`);
        const each_array_1 = $.ensure_array_like(model().slices);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let slice = each_array_1[$$index_1];
          $$renderer3.push(`<tr>`);
          $.push_element($$renderer3, "tr", 44, 307);
          $$renderer3.push(`<th scope="row">`);
          $.push_element($$renderer3, "th", 44, 311);
          $$renderer3.push(`${$.escape(slice.label)}</th>`);
          $.pop_element();
          $$renderer3.push(`<td>`);
          $.push_element($$renderer3, "td", 44, 345);
          $$renderer3.push(`${$.escape(format(slice.value))}</td>`);
          $.pop_element();
          $$renderer3.push(`<td>`);
          $.push_element($$renderer3, "td", 44, 375);
          $$renderer3.push(`${$.escape((slice.fraction * 100).toFixed(1))}%</td>`);
          $.pop_element();
          $$renderer3.push(`</tr>`);
          $.pop_element();
        }
        $$renderer3.push(`<!--]--></tbody>`);
        $.pop_element();
        $$renderer3.push(`</table>`);
        $.pop_element();
        $$renderer3.push(`</details>`);
        $.pop_element();
        $$renderer3.push(`</figure>`);
        $.pop_element();
        $$renderer3.push(` `);
        {
          let header = function($$renderer4, { close }) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attr_class($.clsx(compositeChart().header()))}>`);
            $.push_element($$renderer4, "div", 47, 30);
            $$renderer4.push(`<span class="text-caption font-medium">`);
            $.push_element($$renderer4, "span", 47, 69);
            $$renderer4.push(`${$.escape(label)}</span>`);
            $.pop_element();
            Button($$renderer4, {
              size: "sm",
              variant: "ghost",
              onclick: close,
              children: $.prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->Restore`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----></div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(header);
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
            children: $.prevent_snippet_stringification(($$renderer4) => {
              if (expanded) {
                $$renderer4.push(`<!--[0--><div class="flex h-full min-h-0 flex-col">`);
                $.push_element($$renderer4, "div", 48, 16);
                plot($$renderer4, true);
                $$renderer4.push(`<!---->`);
                legendContent($$renderer4);
                $$renderer4.push(`<!----></div>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            }),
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
    },
    DonutChart
  );
}
DonutChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var DonutChart_default = DonutChart;
export {
  DonutChart_default as default
};
