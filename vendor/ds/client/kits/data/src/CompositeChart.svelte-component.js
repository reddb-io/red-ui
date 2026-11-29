import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Dialog } from "@reddb-io/design-system/base";
import { resolveCompositeChart } from "./core/composite-chart.js";
import { compositeChart } from "./composite-chart.variants.js";
import Panel from "./internal/CompositeChartPanel.svelte-component.js";
var root = $.from_html(`<div><span class="text-caption font-medium"> </span><!></div>`);
var root_1 = $.from_html(`<div data-composite-expanded="" class="h-full min-h-0"><!></div>`);
var root_2 = $.from_html(`<section data-composite-chart=""><!> <!></section>`);
function CompositeChart($$anchor, $$props) {
  $.push($$props, true);
  let categoryLabelAngle = $.prop($$props, "categoryLabelAngle", 3, 0), columnMode = $.prop($$props, "columnMode", 3, "grouped"), barPadding = $.prop($$props, "barPadding", 3, 0.28), dataLabels = $.prop($$props, "dataLabels", 3, "none"), showTotals = $.prop($$props, "showTotals", 3, false), activeX = $.prop($$props, "activeX", 15, null), layout = $.prop($$props, "layout", 3, "roomy"), readout = $.prop($$props, "readout", 3, "auto"), orientation = $.prop($$props, "orientation", 3, "vertical"), references = $.prop($$props, "references", 19, () => []), presentation = $.prop($$props, "presentation", 3, "full"), legend = $.prop($$props, "legend", 3, "compact"), interactive = $.prop($$props, "interactive", 3, true), hiddenSeries = $.prop($$props, "hiddenSeries", 31, () => $.proxy([])), expandable = $.prop($$props, "expandable", 3, true), expanded = $.prop($$props, "expanded", 15, false), expandLabel = $.prop($$props, "expandLabel", 3, "Maximize"), restoreLabel = $.prop($$props, "restoreLabel", 3, "Restore"), loading = $.prop($$props, "loading", 3, "lazy"), className = $.prop($$props, "class", 3, "");
  const styles = compositeChart();
  const model = $.derived(() => resolveCompositeChart($$props.data, orientation(), $$props.primaryAxis, $$props.secondaryAxis, references(), $$props.timeRange, {
    categoryLabelAngle: categoryLabelAngle(),
    palette: $$props.palette,
    columnMode: columnMode(),
    barPadding: barPadding(),
    strokeWidth: $$props.strokeWidth,
    dataLabels: dataLabels(),
    showTotals: showTotals()
  }));
  const panel = $.derived(() => ({
    model: $.get(model),
    label: $$props.label,
    layoutMode: layout(),
    readoutMode: readout(),
    orientation: orientation(),
    primaryAxis: $$props.primaryAxis,
    secondaryAxis: $$props.secondaryAxis,
    formatX: $$props.formatX,
    presentation: presentation(),
    legend: legend(),
    interactive: interactive(),
    hiddenSeries: hiddenSeries(),
    activeX: activeX(),
    size: $$props.size,
    height: $$props.height,
    loading: loading()
  }));
  function inspect(value) {
    activeX(value);
    $$props.onactivexchange?.(value);
  }
  function toggle(id) {
    hiddenSeries(hiddenSeries().includes(id) ? hiddenSeries().filter((value) => value !== id) : [...hiddenSeries(), id]);
    $$props.onhiddenserieschange?.(hiddenSeries());
  }
  function expand() {
    expanded(true);
    $$props.onexpandedchange?.(true);
  }
  var section = root_2();
  var node = $.child(section);
  {
    const actions = ($$anchor2) => {
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      {
        var consequent = ($$anchor3) => {
          {
            let $0 = $.derived(() => `${expandLabel()} ${$$props.label}`);
            Button($$anchor3, {
              variant: "ghost",
              size: "sm",
              get "aria-label"() {
                return $.get($0);
              },
              onclick: expand,
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text = $.text();
                $.template_effect(() => $.set_text(text, expandLabel()));
                $.append($$anchor4, text);
              },
              $$slots: { default: true }
            });
          }
        };
        $.if(node_1, ($$render) => {
          if (expandable()) $$render(consequent);
        });
      }
      $.append($$anchor2, fragment);
    };
    Panel(node, $.spread_props(() => $.get(panel), {
      onactivechange: inspect,
      ontoggle: toggle,
      actions,
      $$slots: { actions: true }
    }));
  }
  var node_2 = $.sibling(node, 2);
  {
    const header = ($$anchor2, $$arg0) => {
      let close = () => ($$arg0?.()).close;
      var div = root();
      var span = $.child(div);
      var text_1 = $.only_child(span, true);
      var node_3 = $.sibling(span);
      Button(node_3, {
        variant: "ghost",
        size: "sm",
        get onclick() {
          return close();
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_2 = $.text();
          $.template_effect(() => $.set_text(text_2, restoreLabel()));
          $.append($$anchor3, text_2);
        },
        $$slots: { default: true }
      });
      $.reset(div);
      $.template_effect(
        ($02) => {
          $.set_class(div, 1, $02);
          $.set_text(text_1, $$props.label);
        },
        [() => $.clsx(styles.header())]
      );
      $.append($$anchor2, div);
    };
    let $0 = $.derived(() => styles.dialog());
    Dialog(node_2, {
      get title() {
        return $$props.label;
      },
      size: "xl",
      get onopenchange() {
        return $$props.onexpandedchange;
      },
      get class() {
        return $.get($0);
      },
      get open() {
        return expanded();
      },
      set open($$value) {
        expanded($$value);
      },
      header,
      children: ($$anchor2, $$slotProps) => {
        var fragment_4 = $.comment();
        var node_4 = $.first_child(fragment_4);
        {
          var consequent_1 = ($$anchor3) => {
            var div_1 = root_1();
            var node_5 = $.child(div_1);
            Panel(node_5, $.spread_props(() => $.get(panel), {
              fill: true,
              loading: "eager",
              onactivechange: inspect,
              ontoggle: toggle
            }));
            $.reset(div_1);
            $.append($$anchor3, div_1);
          };
          $.if(node_4, ($$render) => {
            if (expanded()) $$render(consequent_1);
          });
        }
        $.append($$anchor2, fragment_4);
      },
      $$slots: { header: true, default: true }
    });
  }
  $.reset(section);
  $.template_effect(
    ($0) => {
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
    },
    [
      () => $.clsx(styles.root({
        class: `${$$props.height === "fill" ? "h-full" : ""} ${className()}`
      }))
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  CompositeChart as default
};
