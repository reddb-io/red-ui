import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import CompositeChart from "./CompositeChart.svelte-component.js";
import { projectionChartModel } from "./projection-chart.js";
import { projectionChart } from "./projection-chart.variants.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<div><dt> </dt><dd> </dd></div>`);
var root_2 = $.from_html(`<li> </li>`);
var root_3 = $.from_html(`<ul></ul>`);
var root_4 = $.from_html(`<section data-projection-chart=""><div><div><p> </p><p> <!></p></div> <dl></dl></div> <!> <!></section>`);
function ProjectionChart($$anchor, $$props) {
  $.push($$props, true);
  let metrics = $.prop($$props, "metrics", 19, () => []), annotations = $.prop($$props, "annotations", 19, () => []), nowLabel = $.prop($$props, "nowLabel", 3, "Now"), recordedLabel = $.prop($$props, "recordedLabel", 3, "Recorded"), projectedLabel = $.prop($$props, "projectedLabel", 3, "Projected"), series = $.prop($$props, "series", 3, 1), formatValue = $.prop($$props, "formatValue", 3, String), formatTime = $.prop($$props, "formatTime", 3, String), className = $.prop($$props, "class", 3, "");
  const model = $.derived(() => projectionChartModel({
    label: $$props.label,
    value: $$props.value,
    recorded: $$props.recorded,
    projected: $$props.projected,
    now: $$props.now,
    valueDomain: $$props.valueDomain,
    annotations: annotations(),
    nowLabel: nowLabel(),
    recordedLabel: recordedLabel(),
    projectedLabel: projectedLabel(),
    series: series()
  }));
  const styles = projectionChart();
  var section = root_4();
  var div = $.child(section);
  var div_1 = $.child(div);
  var p = $.child(div_1);
  var text = $.only_child(p, true);
  var p_1 = $.sibling(p);
  var text_1 = $.child(p_1);
  var node = $.sibling(text_1);
  {
    var consequent = ($$anchor2) => {
      var span = root();
      var text_2 = $.only_child(span, true);
      $.template_effect(
        ($0) => {
          $.set_class(span, 1, $0);
          $.set_text(text_2, $$props.context);
        },
        [() => $.clsx(styles.context())]
      );
      $.append($$anchor2, span);
    };
    $.if(node, ($$render) => {
      if ($$props.context) $$render(consequent);
    });
  }
  $.reset(p_1);
  $.reset(div_1);
  var dl = $.sibling(div_1, 2);
  $.each(dl, 21, metrics, $.index, ($$anchor2, metric) => {
    var div_2 = root_1();
    var dt = $.child(div_2);
    var text_3 = $.only_child(dt, true);
    var dd = $.sibling(dt);
    var text_4 = $.only_child(dd, true);
    $.reset(div_2);
    $.template_effect(
      ($0, $1) => {
        $.set_class(dt, 1, $0);
        $.set_text(text_3, $.get(metric).label);
        $.set_class(dd, 1, $1);
        $.set_text(text_4, $.get(metric).value);
      },
      [
        () => $.clsx(styles.metricLabel()),
        () => $.clsx(styles.metricValue())
      ]
    );
    $.append($$anchor2, div_2);
  });
  $.reset(dl);
  $.reset(div);
  var node_1 = $.sibling(div, 2);
  {
    let $0 = $.derived(() => ({
      label: $$props.label,
      domain: $$props.valueDomain,
      format: formatValue()
    }));
    CompositeChart(node_1, {
      get label() {
        return $$props.label;
      },
      get data() {
        return $.get(model).data;
      },
      get references() {
        return $.get(model).references;
      },
      get primaryAxis() {
        return $.get($0);
      },
      formatX: (x) => formatTime()(Number(x)),
      expandable: false,
      layout: "dense",
      readout: "overlay",
      size: "md"
    });
  }
  var node_2 = $.sibling(node_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var ul = root_3();
      $.each(ul, 21, annotations, (annotation) => annotation.id, ($$anchor3, annotation) => {
        var li = root_2();
        var text_5 = $.only_child(li);
        $.template_effect(($0) => $.set_text(text_5, `${$.get(annotation).label ?? ""}: ${$0 ?? ""}`), [() => formatTime()($.get(annotation).time)]);
        $.append($$anchor3, li);
      });
      $.reset(ul);
      $.template_effect(
        ($0) => {
          $.set_attribute(ul, "aria-label", `${$$props.label} annotations`);
          $.set_class(ul, 1, $0);
        },
        [() => $.clsx(styles.annotations())]
      );
      $.append($$anchor2, ul);
    };
    $.if(node_2, ($$render) => {
      if (annotations().length) $$render(consequent_1);
    });
  }
  $.reset(section);
  $.template_effect(
    ($0, $1, $2, $3, $4) => {
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(div, 1, $1);
      $.set_class(p, 1, $2);
      $.set_text(text, $$props.label);
      $.set_class(p_1, 1, $3);
      $.set_text(text_1, `${$$props.value ?? ""} `);
      $.set_class(dl, 1, $4);
    },
    [
      () => $.clsx(styles.root({ class: className() })),
      () => $.clsx(styles.header()),
      () => $.clsx(styles.label()),
      () => $.clsx(styles.headline()),
      () => $.clsx(styles.metrics())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  ProjectionChart as default
};
