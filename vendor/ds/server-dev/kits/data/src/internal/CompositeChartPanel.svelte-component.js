CompositeChartPanel[$.FILENAME] = "kits/data/src/internal/CompositeChartPanel.svelte";
import * as $ from "svelte/internal/server";
import { onMount } from "svelte";
import { Skeleton, quietControl } from "@reddb-io/design-system/base";
import { COMFORTABLE_CHART_RHYTHM, observeChartRhythm } from "../chart.js";
import {
  chartSurface,
  chartReadout,
  chartRows,
  chartHeightStyle,
  chartAdaptiveHeight
} from "../chart-layout.variants.js";
import { chartTimeIndex, chartCursor } from "../core/chart-time.js";
import { compositeChart } from "../composite-chart.variants.js";
import {
  compositeLayout,
  compositeNearest,
  compositeKey,
  compositeInspection
} from "../core/composite-chart.js";
import { compositeChartEngine } from "../chart-engines.js";
import { lazyChart } from "../chart-loader.runes.js";
import { compositeSkeletonShape } from "../core/chart-skeleton.js";
function CompositeChartPanel($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      const {
        model,
        label,
        layoutMode,
        readoutMode,
        orientation,
        primaryAxis,
        secondaryAxis,
        formatX,
        presentation,
        legend,
        interactive,
        hiddenSeries,
        activeX,
        onactivechange,
        ontoggle,
        size,
        height,
        fill = false,
        loading,
        actions
      } = $$props;
      const styles = compositeChart();
      let figure = void 0;
      let box = void 0;
      let probe;
      let rhythm = COMFORTABLE_CHART_RHYTHM;
      let keyboard = false;
      const chart = lazyChart(compositeChartEngine, () => figure, () => loading);
      onMount(() => observeChartRhythm(probe, (next) => rhythm = next));
      const fills = $.derived(() => fill || height === "fill");
      const drawingWidth = $.derived(() => Math.max(1, box?.width ? Math.floor(box.width) : 640));
      const drawingHeight = $.derived(() => Math.max(1, box?.height ? Math.floor(box.height) : typeof height === "number" ? height : rhythm.row * chartRows(layoutMode, 10, size)));
      const layout = $.derived(() => compositeLayout(model, drawingWidth(), drawingHeight(), orientation === "horizontal", presentation, primaryAxis, secondaryAxis, formatX));
      const inspection = $.derived(() => compositeInspection(model, hiddenSeries, chartTimeIndex(model.samples, activeX, (sample) => sample.key), primaryAxis, secondaryAxis, formatX, legend === "compact"));
      function pointer(event) {
        if (!interactive || !model.samples.length) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const horizontal = orientation === "horizontal";
        const position = horizontal ? event.clientY - rect.top - layout().padding.top : event.clientX - rect.left - layout().padding.left;
        const fraction = Math.max(0, Math.min(1, position / (horizontal ? layout().plotHeight : layout().plotWidth)));
        keyboard = false;
        onactivechange(model.samples[compositeNearest(model.samples, model.sampleDomain[0] + fraction * (model.sampleDomain[1] - model.sampleDomain[0]))].key);
      }
      function key(event) {
        if (!interactive) return;
        if (event.key === "Escape") {
          onactivechange(null);
          return;
        }
        const next = compositeKey(event.key, inspection().index, model.samples.length);
        if (next === void 0) return;
        event.preventDefault();
        keyboard = true;
        onactivechange(model.samples[next].key);
      }
      $$renderer2.push(`<figure data-ds-chart="" data-chart-kind="composite-chart"${$.attr("data-chart-orientation", orientation)}${$.attr("data-chart-inspecting", chartCursor(activeX, model.sampleDomain) !== void 0 ? "" : void 0)}${$.attr("data-chart-presentation", presentation)}${$.attr("data-chart-layout", layoutMode)}${$.attr("data-chart-readout", readoutMode)}${$.attr("aria-busy", !chart.Engine || void 0)}${$.attr("data-chart-loaded", chart.Engine ? "" : void 0)} role="group"${$.attr("aria-label", label)}${$.attr("aria-describedby", model.references.length ? `${uid}-references` : void 0)}${$.attr_class(`${styles.panel()} ${chartSurface({ fill: fills() })}`)}>`);
      $.push_element($$renderer2, "figure", 68, 0);
      $$renderer2.push(`<span${$.attr("id", `${uid}-references`)} class="sr-only">`);
      $.push_element($$renderer2, "span", 73, 2);
      $$renderer2.push(`References: ${$.escape(model.references.map((reference) => reference.label).join(", "))}</span>`);
      $.pop_element();
      $$renderer2.push(` <span${$.attr("id", `${uid}-help`)} class="sr-only">`);
      $.push_element($$renderer2, "span", 74, 2);
      $$renderer2.push(`Use arrow keys to inspect samples. Home and End select the first and last sample.</span>`);
      $.pop_element();
      $$renderer2.push(` <span aria-hidden="true" class="pointer-events-none invisible absolute start-0 top-0 h-[var(--reddb-spatial-control-height-md)] w-[var(--reddb-spatial-inset-sm)]">`);
      $.push_element($$renderer2, "span", 75, 2);
      $$renderer2.push(`</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (legend === "compact" || actions || primaryAxis || secondaryAxis) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles.toolbar()))}>`);
        $.push_element($$renderer2, "div", 77, 4);
        if (legend === "compact") {
          $$renderer2.push(`<!--[0--><div data-chart-legend=""${$.attr("aria-label", `${label} series`)}${$.attr_class($.clsx(styles.legend()))}>`);
          $.push_element($$renderer2, "div", 79, 8);
          $$renderer2.push(`<!--[-->`);
          const each_array = $.ensure_array_like(model.series);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let series = each_array[$$index];
            $$renderer2.push(`<button type="button"${$.attr("data-chart-legend-item", series.id)}${$.attr("aria-pressed", !hiddenSeries.includes(series.id))}${$.attr_class($.clsx(quietControl({ ink: "foreground", class: styles.legendItem() })))}>`);
            $.push_element($$renderer2, "button", 81, 12);
            $$renderer2.push(`<svg aria-hidden="true" viewBox="0 0 16 12"${$.attr_class(`${styles.swatch()} h-[1em]`)}>`);
            $.push_element($$renderer2, "svg", 83, 14);
            if (series.kind === "candlestick") {
              $$renderer2.push(`<!--[0--><path d="M8 0V12M4 3H12V9H4Z"${$.attr("stroke", series.paint)} fill="none">`);
              $.push_element($$renderer2, "path", 84, 51);
              $$renderer2.push(`</path>`);
              $.pop_element();
            } else if (series.kind === "column") {
              $$renderer2.push(`<!--[1--><rect x="3" y="2" width="10" height="8"${$.attr("fill", series.paint)}>`);
              $.push_element($$renderer2, "rect", 85, 51);
              $$renderer2.push(`</rect>`);
              $.pop_element();
            } else {
              $$renderer2.push(`<!--[-1--><line x1="0" x2="16" y1="6" y2="6"${$.attr("stroke", series.paint)} stroke-width="2"${$.attr("stroke-dasharray", series.dash)}>`);
              $.push_element($$renderer2, "line", 86, 23);
              $$renderer2.push(`</line>`);
              $.pop_element();
            }
            $$renderer2.push(`<!--]--></svg>`);
            $.pop_element();
            $$renderer2.push(` <span>`);
            $.push_element($$renderer2, "span", 88, 14);
            $$renderer2.push(`${$.escape(series.label)}</span>`);
            $.pop_element();
            $$renderer2.push(`</button>`);
            $.pop_element();
          }
          $$renderer2.push(`<!--]--></div>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <div data-chart-axis-key=""${$.attr_class($.clsx(styles.axes()))}>`);
        $.push_element($$renderer2, "div", 93, 6);
        if (primaryAxis) {
          $$renderer2.push(`<!--[0-->${$.escape(primaryAxis.label)} (${$.escape(orientation === "vertical" ? "left" : "bottom")})`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (secondaryAxis) {
          $$renderer2.push(`<!--[0-->${$.escape(primaryAxis ? " \xB7 " : "")}${$.escape(secondaryAxis.label)} (${$.escape(orientation === "vertical" ? "right" : "top")})`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (actions) {
          $$renderer2.push("<!--[0-->");
          actions($$renderer2);
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div data-chart-explorer=""${$.attr_class(`${styles.plot()} ${fills() ? "flex-1" : chartAdaptiveHeight(layoutMode, 10, size, height)}`)}${$.attr("role", interactive ? "slider" : void 0)}${$.attr("tabindex", interactive && model.samples.length ? 0 : void 0)}${$.attr("aria-label", interactive ? `Explore ${label}` : void 0)}${$.attr("aria-orientation", interactive ? orientation === "horizontal" ? "vertical" : "horizontal" : void 0)}${$.attr("aria-describedby", interactive ? `${uid}-help` : void 0)}${$.attr("aria-valuemin", interactive ? 0 : void 0)}${$.attr("aria-valuemax", interactive ? Math.max(0, model.samples.length - 1) : void 0)}${$.attr("aria-valuenow", interactive ? inspection().index : void 0)}${$.attr("aria-valuetext", interactive ? inspection().announcement : void 0)}${$.attr_style("", {
        height: fills() ? void 0 : chartHeightStyle(layoutMode, 10, size, height)
      })}>`);
      $.push_element($$renderer2, "div", 101, 2);
      if (chart.Engine) {
        $$renderer2.push("<!--[0-->");
        const Engine = chart.Engine;
        if (Engine) {
          $$renderer2.push("<!--[-->");
          Engine($$renderer2, {
            model,
            layout: layout(),
            hiddenSeries,
            presentation,
            cursor: interactive ? chartCursor(activeX, model.sampleDomain) : void 0
          });
          $$renderer2.push("<!--]-->");
        } else {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push("<!--]-->");
        }
      } else {
        $$renderer2.push(`<!--[-1--><div data-chart-placeholder="" aria-hidden="true" class="h-full w-full">`);
        $.push_element($$renderer2, "div", 112, 11);
        Skeleton($$renderer2, {
          shape: compositeSkeletonShape(model, orientation),
          class: "h-full max-w-none"
        });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--> `);
      if (inspection().empty) {
        $$renderer2.push(`<!--[0--><div data-composite-empty=""${$.attr_class($.clsx(styles.empty()))}>`);
        $.push_element($$renderer2, "div", 113, 26);
        $$renderer2.push(`${$.escape(inspection().empty)}</div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (interactive) {
        $$renderer2.push(`<!--[0--><div data-chart-tooltip=""${$.attr("aria-live", keyboard ? "polite" : "off")}${$.attr_class($.clsx(readoutMode === "hidden" ? "sr-only" : `${styles.readout()} ${chartReadout(layoutMode, readoutMode)}`))}>`);
        $.push_element($$renderer2, "div", 116, 4);
        $$renderer2.push(`<span data-chart-sample="">`);
        $.push_element($$renderer2, "span", 117, 6);
        $$renderer2.push(`${$.escape(inspection().sampleLabel)}</span>`);
        $.pop_element();
        $$renderer2.push(` <!--[-->`);
        const each_array_1 = $.ensure_array_like(inspection().readings);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let reading = each_array_1[$$index_1];
          $$renderer2.push(`<span${$.attr("data-chart-reading", reading.id)}>`);
          $.push_element($$renderer2, "span", 119, 8);
          $$renderer2.push(`${$.escape(reading.label)} <strong class="font-medium text-foreground">`);
          $.push_element($$renderer2, "strong", 119, 62);
          $$renderer2.push(`${$.escape(reading.value)}</strong>`);
          $.pop_element();
          $$renderer2.push(`</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></figure>`);
      $.pop_element();
    },
    CompositeChartPanel
  );
}
CompositeChartPanel.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CompositeChartPanel_default = CompositeChartPanel;
export {
  CompositeChartPanel_default as default
};
