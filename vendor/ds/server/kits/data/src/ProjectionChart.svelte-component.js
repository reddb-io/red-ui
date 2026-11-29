import * as $ from "svelte/internal/server";
import CompositeChart from "./CompositeChart.svelte-component.js";
import { projectionChartModel } from "./projection-chart.js";
import { projectionChart } from "./projection-chart.variants.js";
function ProjectionChart($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $$renderer2.push(`<section data-projection-chart=""${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: className })))}><div${$.attr_class($.clsx(styles.header()))}><div><p${$.attr_class($.clsx(styles.label()))}>${$.escape(label)}</p><p${$.attr_class($.clsx(styles.headline()))}>${$.escape(value)} `);
    if (context) {
      $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(styles.context()))}>${$.escape(context)}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></p></div> <dl${$.attr_class($.clsx(styles.metrics()))}><!--[-->`);
    const each_array = $.ensure_array_like(metrics);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let metric = each_array[$$index];
      $$renderer2.push(`<div><dt${$.attr_class($.clsx(styles.metricLabel()))}>${$.escape(metric.label)}</dt><dd${$.attr_class($.clsx(styles.metricValue()))}>${$.escape(metric.value)}</dd></div>`);
    }
    $$renderer2.push(`<!--]--></dl></div> `);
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
      $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", `${label} annotations`)}${$.attr_class($.clsx(styles.annotations()))}><!--[-->`);
      const each_array_1 = $.ensure_array_like(annotations);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let annotation = each_array_1[$$index_1];
        $$renderer2.push(`<li>${$.escape(annotation.label)}: ${$.escape(formatTime(annotation.time))}</li>`);
      }
      $$renderer2.push(`<!--]--></ul>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section>`);
  });
}
export {
  ProjectionChart as default
};
