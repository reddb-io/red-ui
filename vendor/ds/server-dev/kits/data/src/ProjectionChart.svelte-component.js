ProjectionChart[$.FILENAME] = "kits/data/src/ProjectionChart.svelte";
import * as $ from "svelte/internal/server";
import CompositeChart from "./CompositeChart.svelte-component.js";
import { projectionChartModel } from "./projection-chart.js";
import { projectionChart } from "./projection-chart.variants.js";
function ProjectionChart($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        value,
        context,
        metrics = [],
        recorded,
        projected,
        now,
        valueDomain,
        annotations = [],
        nowLabel = "Now",
        recordedLabel = "Recorded",
        projectedLabel = "Projected",
        series = 1,
        formatValue = String,
        formatTime = String,
        class: className = ""
      } = $$props;
      const model = $.derived(() => projectionChartModel({
        label,
        value,
        recorded,
        projected,
        now,
        valueDomain,
        annotations,
        nowLabel,
        recordedLabel,
        projectedLabel,
        series
      }));
      const styles = projectionChart();
      $$renderer2.push(`<section data-projection-chart=""${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 16, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(styles.header()))}>`);
      $.push_element($$renderer2, "div", 17, 2);
      $$renderer2.push(`<div>`);
      $.push_element($$renderer2, "div", 18, 4);
      $$renderer2.push(`<p${$.attr_class($.clsx(styles.label()))}>`);
      $.push_element($$renderer2, "p", 18, 9);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(`<p${$.attr_class($.clsx(styles.headline()))}>`);
      $.push_element($$renderer2, "p", 18, 46);
      $$renderer2.push(`${$.escape(value)} `);
      if (context) {
        $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(styles.context()))}>`);
        $.push_element($$renderer2, "span", 18, 96);
        $$renderer2.push(`${$.escape(context)}</span>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></p>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` <dl${$.attr_class($.clsx(styles.metrics()))}>`);
      $.push_element($$renderer2, "dl", 19, 4);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(metrics);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let metric = each_array[$$index];
        $$renderer2.push(`<div>`);
        $.push_element($$renderer2, "div", 19, 58);
        $$renderer2.push(`<dt${$.attr_class($.clsx(styles.metricLabel()))}>`);
        $.push_element($$renderer2, "dt", 19, 63);
        $$renderer2.push(`${$.escape(metric.label)}</dt>`);
        $.pop_element();
        $$renderer2.push(`<dd${$.attr_class($.clsx(styles.metricValue()))}>`);
        $.push_element($$renderer2, "dd", 19, 115);
        $$renderer2.push(`${$.escape(metric.value)}</dd>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></dl>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      CompositeChart($$renderer2, {
        label,
        data: model().data,
        references: model().references,
        primaryAxis: { label, domain: valueDomain, format: formatValue },
        formatX: (x) => formatTime(Number(x)),
        expandable: false,
        layout: "dense",
        readout: "overlay",
        size: "md"
      });
      $$renderer2.push(`<!----> `);
      if (annotations.length) {
        $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", `${label} annotations`)}${$.attr_class($.clsx(styles.annotations()))}>`);
        $.push_element($$renderer2, "ul", 22, 26);
        $$renderer2.push(`<!--[-->`);
        const each_array_1 = $.ensure_array_like(annotations);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let annotation = each_array_1[$$index_1];
          $$renderer2.push(`<li>`);
          $.push_element($$renderer2, "li", 22, 144);
          $$renderer2.push(`${$.escape(annotation.label)}: ${$.escape(formatTime(annotation.time))}</li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></ul>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    ProjectionChart
  );
}
ProjectionChart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ProjectionChart_default = ProjectionChart;
export {
  ProjectionChart_default as default
};
