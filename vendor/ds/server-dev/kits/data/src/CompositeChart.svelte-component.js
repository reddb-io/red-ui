CompositeChart[$.FILENAME] = "kits/data/src/CompositeChart.svelte";
import * as $ from "svelte/internal/server";
import { Button, Dialog } from "@reddb-io/design-system/base";
import { resolveCompositeChart } from "./core/composite-chart.js";
import { compositeChart } from "./composite-chart.variants.js";
import Panel from "./internal/CompositeChartPanel.svelte-component.js";
function CompositeChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        categoryLabelAngle = 0,
        palette,
        columnMode = "grouped",
        barPadding = 0.28,
        strokeWidth,
        dataLabels = "none",
        showTotals = false,
        data,
        label,
        timeRange,
        activeX = null,
        onactivexchange,
        layout = "roomy",
        readout = "auto",
        orientation = "vertical",
        primaryAxis,
        secondaryAxis,
        references = [],
        formatX,
        presentation = "full",
        legend = "compact",
        interactive = true,
        hiddenSeries = [],
        expandable = true,
        expanded = false,
        expandLabel = "Maximize",
        restoreLabel = "Restore",
        size,
        height,
        loading = "lazy",
        onhiddenserieschange,
        onexpandedchange,
        class: className = ""
      } = $$props;
      const styles = compositeChart();
      const model = $.derived(() => resolveCompositeChart(data, orientation, primaryAxis, secondaryAxis, references, timeRange, {
        categoryLabelAngle,
        palette,
        columnMode,
        barPadding,
        strokeWidth,
        dataLabels,
        showTotals
      }));
      const panel = $.derived(() => ({
        model: model(),
        label,
        layoutMode: layout,
        readoutMode: readout,
        orientation,
        primaryAxis,
        secondaryAxis,
        formatX,
        presentation,
        legend,
        interactive,
        hiddenSeries,
        activeX,
        size,
        height,
        loading
      }));
      function inspect(value) {
        activeX = value;
        onactivexchange?.(value);
      }
      function toggle(id) {
        hiddenSeries = hiddenSeries.includes(id) ? hiddenSeries.filter((value) => value !== id) : [...hiddenSeries, id];
        onhiddenserieschange?.(hiddenSeries);
      }
      function expand() {
        expanded = true;
        onexpandedchange?.(true);
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<section data-composite-chart=""${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: `${height === "fill" ? "h-full" : ""} ${className}` })))}>`);
        $.push_element($$renderer3, "section", 37, 0);
        {
          let actions = function($$renderer4) {
            $.validate_snippet_args($$renderer4);
            if (expandable) {
              $$renderer4.push("<!--[0-->");
              Button($$renderer4, {
                variant: "ghost",
                size: "sm",
                "aria-label": `${expandLabel} ${label}`,
                onclick: expand,
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<!---->${$.escape(expandLabel)}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          };
          $.prevent_snippet_stringification(actions);
          Panel($$renderer3, $.spread_props([
            panel(),
            {
              onactivechange: inspect,
              ontoggle: toggle,
              actions,
              $$slots: { actions: true }
            }
          ]));
        }
        $$renderer3.push(`<!----> `);
        {
          let header = function($$renderer4, { close }) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attr_class($.clsx(styles.header()))}>`);
            $.push_element($$renderer4, "div", 42, 32);
            $$renderer4.push(`<span class="text-caption font-medium">`);
            $.push_element($$renderer4, "span", 42, 61);
            $$renderer4.push(`${$.escape(label)}</span>`);
            $.pop_element();
            Button($$renderer4, {
              variant: "ghost",
              size: "sm",
              onclick: close,
              children: $.prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->${$.escape(restoreLabel)}`);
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
            class: styles.dialog(),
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
                $$renderer4.push(`<!--[0--><div data-composite-expanded="" class="h-full min-h-0">`);
                $.push_element($$renderer4, "div", 44, 6);
                Panel($$renderer4, $.spread_props([
                  panel(),
                  {
                    fill: true,
                    loading: "eager",
                    onactivechange: inspect,
                    ontoggle: toggle
                  }
                ]));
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
        $$renderer3.push(`<!----></section>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { activeX, hiddenSeries, expanded });
    },
    CompositeChart
  );
}
CompositeChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CompositeChart_default = CompositeChart;
export {
  CompositeChart_default as default
};
