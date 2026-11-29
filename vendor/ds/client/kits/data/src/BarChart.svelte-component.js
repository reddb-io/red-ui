import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { formatChartNumber } from "./chart.js";
import CompositeChart from "./CompositeChart.svelte-component.js";
import { barModel } from "./core/bar-chart.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "data",
  "series",
  "sort",
  "category",
  "hiddenSeries",
  "expanded",
  "activeX"
]);
var root = $.from_html(`<div class="min-w-0"><!></div>`);
var root_1 = $.from_html(`<div class="flex min-w-0 flex-wrap gap-[var(--reddb-spatial-gap-md)]"></div>`);
var root_2 = $.from_html(`<th scope="col"> </th>`);
var root_3 = $.from_html(`<th scope="col">Value</th>`);
var root_4 = $.from_html(`<td> </td>`);
var root_5 = $.from_html(`<tr><th scope="row"> </th><!></tr>`);
var root_6 = $.from_html(`<!> <!> <details class="text-caption"><summary class="min-h-[var(--reddb-spatial-control-height-sm)] content-center focus-visible:outline-2 focus-visible:outline-focus"> </summary> <div class="min-w-0 overflow-x-auto"><table class="w-full text-start"><caption class="sr-only"> </caption><thead><tr><th scope="col">Category</th><!></tr></thead><tbody></tbody></table></div></details>`, 1);
function BarChart($$anchor, $$props) {
  $.push($$props, true);
  let sort = $.prop($$props, "sort", 3, "input"), hiddenSeries = $.prop($$props, "hiddenSeries", 31, () => $.proxy([])), expanded = $.prop($$props, "expanded", 15, false), activeX = $.prop($$props, "activeX", 15, null), rest = $.rest_props($$props, rest_excludes);
  const model = $.derived(() => barModel($$props.data, $$props.series, sort(), $$props.palette));
  var fragment = root_6();
  var node = $.first_child(fragment);
  CompositeChart(node, $.spread_props(() => rest, {
    get data() {
      return $.get(model).layers;
    },
    get formatX() {
      return $.get(model).formatX;
    },
    get hiddenSeries() {
      return hiddenSeries();
    },
    set hiddenSeries($$value) {
      hiddenSeries($$value);
    },
    get expanded() {
      return expanded();
    },
    set expanded($$value) {
      expanded($$value);
    },
    get activeX() {
      return activeX();
    },
    set activeX($$value) {
      activeX($$value);
    }
  }));
  var node_1 = $.sibling(node, 2);
  {
    var consequent = ($$anchor2) => {
      var div = root_1();
      $.each(div, 21, () => $.get(model).categories, (item) => item.id, ($$anchor3, item) => {
        var div_1 = root();
        var node_2 = $.child(div_1);
        $.snippet(node_2, () => $$props.category, () => $.get(item));
        $.reset(div_1);
        $.append($$anchor3, div_1);
      });
      $.reset(div);
      $.template_effect(() => $.set_attribute(div, "aria-label", `${$$props.label} categories`));
      $.append($$anchor2, div);
    };
    $.if(node_1, ($$render) => {
      if ($$props.category) $$render(consequent);
    });
  }
  var details = $.sibling(node_1, 2);
  var summary = $.child(details);
  var text = $.only_child(summary);
  var div_2 = $.sibling(summary, 2);
  var table = $.child(div_2);
  var caption = $.child(table);
  var text_1 = $.only_child(caption);
  var thead = $.sibling(caption);
  var tr = $.child(thead);
  var node_3 = $.sibling($.child(tr));
  {
    var consequent_1 = ($$anchor2) => {
      var fragment_1 = $.comment();
      var node_4 = $.first_child(fragment_1);
      $.each(node_4, 17, () => $$props.series, (item) => item.id, ($$anchor3, item) => {
        var th = root_2();
        var text_2 = $.only_child(th, true);
        $.template_effect(() => $.set_text(text_2, $.get(item).label));
        $.append($$anchor3, th);
      });
      $.append($$anchor2, fragment_1);
    };
    var alternate = ($$anchor2) => {
      var th_1 = root_3();
      $.append($$anchor2, th_1);
    };
    $.if(node_3, ($$render) => {
      if ($$props.series?.length) $$render(consequent_1);
      else $$render(alternate, -1);
    });
  }
  $.reset(tr);
  $.reset(thead);
  var tbody = $.sibling(thead);
  $.each(tbody, 21, () => $.get(model).categories, (item) => item.id, ($$anchor2, item) => {
    var tr_1 = root_5();
    var th_2 = $.child(tr_1);
    var text_3 = $.only_child(th_2, true);
    var node_5 = $.sibling(th_2);
    {
      var consequent_2 = ($$anchor3) => {
        var fragment_2 = $.comment();
        var node_6 = $.first_child(fragment_2);
        $.each(node_6, 17, () => $$props.series, (contribution) => contribution.id, ($$anchor4, contribution) => {
          var td = root_4();
          var text_4 = $.only_child(td, true);
          $.template_effect(($0) => $.set_text(text_4, $0), [
            () => $.get(item).values?.[$.get(contribution).id] == null ? "No sample" : ($$props.primaryAxis?.format ?? formatChartNumber)($.get(item).values[$.get(contribution).id])
          ]);
          $.append($$anchor4, td);
        });
        $.append($$anchor3, fragment_2);
      };
      var alternate_1 = ($$anchor3) => {
        var td_1 = root_4();
        var text_5 = $.only_child(td_1, true);
        $.template_effect(($0) => $.set_text(text_5, $0), [
          () => $.get(item).value == null ? "No sample" : ($$props.primaryAxis?.format ?? formatChartNumber)($.get(item).value)
        ]);
        $.append($$anchor3, td_1);
      };
      $.if(node_5, ($$render) => {
        if ($$props.series?.length) $$render(consequent_2);
        else $$render(alternate_1, -1);
      });
    }
    $.reset(tr_1);
    $.template_effect(() => $.set_text(text_3, $.get(item).label));
    $.append($$anchor2, tr_1);
  });
  $.reset(tbody);
  $.reset(table);
  $.reset(div_2);
  $.reset(details);
  $.template_effect(() => {
    $.set_text(text, `Explore data (${$.get(model).categories.length ?? ""})`);
    $.set_text(text_1, `${$$props.label ?? ""} data`);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  BarChart as default
};
