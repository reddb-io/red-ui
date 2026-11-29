import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Dialog, quietControl } from "@reddb-io/design-system/base";
import { circularModel } from "./core/circular-chart.js";
import { number } from "./visualization.js";
import { compositeChart } from "./composite-chart.variants.js";
import { circularChart } from "./circular-chart.variants.js";
import { chartHeightStyle } from "./chart-layout.variants.js";
import Plot from "./internal/CircularPlot.svelte-component.js";
var root = $.from_html(`<button type="button"><span aria-hidden="true"></span> <span class="tabular-nums"> </span></button>`);
var root_1 = $.from_html(`<div></div>`);
var root_2 = $.from_html(`<p class="text-caption text-ink-muted"> </p>`);
var root_3 = $.from_html(`<tr><th scope="row"> </th><td> </td><td> </td></tr>`);
var root_4 = $.from_html(`<div><span class="text-caption font-medium"> </span><!></div>`);
var root_5 = $.from_html(`<div class="flex h-full min-h-0 flex-col"><!><!></div>`);
var root_6 = $.from_html(`<figure data-circular-chart="DonutChart"><figcaption><div><p class="text-caption font-medium"> </p><!></div><!></figcaption> <!><!> <details class="text-caption"><summary> </summary><table class="w-full text-start"><caption class="sr-only"> </caption><thead><tr><th scope="col">Item</th><th scope="col">Value</th><th scope="col">Share</th></tr></thead><tbody></tbody></table></details></figure> <!>`, 1);
function DonutChart($$anchor, $$props) {
  $.push($$props, true);
  const plot = ($$anchor2, $$arg0) => {
    let fill = $.derived_safe_equal(() => $.fallback($$arg0?.(), false));
    {
      let $0 = $.derived(() => $.get(fill) ? "100%" : chartHeightStyle(layout(), 10, $$props.size, $$props.height) ?? "100%");
      let $1 = $.derived(() => interactive() ? choose : void 0);
      Plot($$anchor2, {
        get data() {
          return $$props.data;
        },
        get label() {
          return $$props.label;
        },
        get selected() {
          return selected();
        },
        get palette() {
          return $$props.palette;
        },
        get labels() {
          return labels();
        },
        get format() {
          return format();
        },
        get thickness() {
          return thickness();
        },
        get center() {
          return $$props.center;
        },
        get height() {
          return $.get($0);
        },
        get onselect() {
          return $.get($1);
        }
      });
    }
  };
  const legendContent = ($$anchor2) => {
    var fragment_1 = $.comment();
    var node = $.first_child(fragment_1);
    {
      var consequent = ($$anchor3) => {
        var div = root_1();
        $.each(div, 21, () => $.get(model).slices, (slice) => slice.id, ($$anchor4, slice) => {
          var button = root();
          var span = $.child(button);
          let styles_1;
          var text = $.sibling(span);
          var span_1 = $.sibling(text);
          var text_1 = $.only_child(span_1, true);
          $.reset(button);
          $.template_effect(
            ($0, $1, $2) => {
              button.disabled = !interactive();
              $.set_attribute(button, "aria-pressed", selected() === $.get(slice).id);
              $.set_attribute(button, "data-circular-legend", $.get(slice).id);
              $.set_class(button, 1, $0);
              $.set_class(span, 1, $1);
              styles_1 = $.set_style(span, "", styles_1, { background: $.get(slice).paint });
              $.set_text(text, `${$.get(slice).label ?? ""} `);
              $.set_text(text_1, $2);
            },
            [
              () => $.clsx(quietControl({ ink: "foreground", class: styles.item() })),
              () => $.clsx(styles.swatch()),
              () => format()($.get(slice).value)
            ]
          );
          $.delegated("click", button, () => choose($.get(slice).id));
          $.append($$anchor4, button);
        });
        $.reset(div);
        $.template_effect(
          ($0) => {
            $.set_attribute(div, "aria-label", `${$$props.label} groups`);
            $.set_class(div, 1, $0);
          },
          [() => $.clsx(styles.legend())]
        );
        $.append($$anchor3, div);
      };
      $.if(node, ($$render) => {
        if (legend() === "compact") $$render(consequent);
      });
    }
    $.append($$anchor2, fragment_1);
  };
  let selected = $.prop($$props, "selected", 15, null), interactive = $.prop($$props, "interactive", 3, true), format = $.prop($$props, "format", 3, number), legend = $.prop($$props, "legend", 3, "compact"), labels = $.prop($$props, "labels", 3, "none"), layout = $.prop($$props, "layout", 3, "roomy"), expandable = $.prop($$props, "expandable", 3, true), expanded = $.prop($$props, "expanded", 15, false), thickness = $.prop($$props, "thickness", 3, 0.25);
  const styles = circularChart();
  const model = $.derived(() => circularModel($$props.data, thickness(), selected(), $$props.palette));
  function choose(id) {
    selected(selected() === id ? null : id);
    $$props.onselectedchange?.(selected());
  }
  function expand() {
    expanded(true);
    $$props.onexpandedchange?.(true);
  }
  var fragment_2 = root_6();
  var figure = $.first_child(fragment_2);
  var figcaption = $.child(figure);
  var div_1 = $.child(figcaption);
  var p = $.child(div_1);
  var text_2 = $.only_child(p, true);
  var node_1 = $.sibling(p);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root_2();
      var text_3 = $.only_child(p_1, true);
      $.template_effect(() => $.set_text(text_3, $$props.description));
      $.append($$anchor2, p_1);
    };
    $.if(node_1, ($$render) => {
      if ($$props.description) $$render(consequent_1);
    });
  }
  $.reset(div_1);
  var node_2 = $.sibling(div_1);
  {
    var consequent_2 = ($$anchor2) => {
      Button($$anchor2, {
        size: "sm",
        variant: "ghost",
        onclick: expand,
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_4 = $.text("Maximize");
          $.append($$anchor3, text_4);
        },
        $$slots: { default: true }
      });
    };
    $.if(node_2, ($$render) => {
      if (expandable() && interactive()) $$render(consequent_2);
    });
  }
  $.reset(figcaption);
  var node_3 = $.sibling(figcaption, 2);
  plot(node_3);
  var node_4 = $.sibling(node_3);
  legendContent(node_4);
  var details = $.sibling(node_4, 2);
  var summary = $.child(details);
  var text_5 = $.only_child(summary);
  var table = $.sibling(summary);
  var caption = $.child(table);
  var text_6 = $.only_child(caption);
  var tbody = $.sibling(caption, 2);
  $.each(tbody, 21, () => $.get(model).slices, (slice) => slice.id, ($$anchor2, slice) => {
    var tr = root_3();
    var th = $.child(tr);
    var text_7 = $.only_child(th, true);
    var td = $.sibling(th);
    var text_8 = $.only_child(td, true);
    var td_1 = $.sibling(td);
    var text_9 = $.only_child(td_1);
    $.reset(tr);
    $.template_effect(
      ($0, $1) => {
        $.set_text(text_7, $.get(slice).label);
        $.set_text(text_8, $0);
        $.set_text(text_9, `${$1 ?? ""}%`);
      },
      [
        () => format()($.get(slice).value),
        () => ($.get(slice).fraction * 100).toFixed(1)
      ]
    );
    $.append($$anchor2, tr);
  });
  $.reset(tbody);
  $.reset(table);
  $.reset(details);
  $.reset(figure);
  var node_5 = $.sibling(figure, 2);
  {
    const header = ($$anchor2, $$arg0) => {
      let close = () => ($$arg0?.()).close;
      var div_2 = root_4();
      var span_2 = $.child(div_2);
      var text_10 = $.only_child(span_2, true);
      var node_6 = $.sibling(span_2);
      Button(node_6, {
        size: "sm",
        variant: "ghost",
        get onclick() {
          return close();
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_11 = $.text("Restore");
          $.append($$anchor3, text_11);
        },
        $$slots: { default: true }
      });
      $.reset(div_2);
      $.template_effect(
        ($02) => {
          $.set_class(div_2, 1, $02);
          $.set_text(text_10, $$props.label);
        },
        [() => $.clsx(compositeChart().header())]
      );
      $.append($$anchor2, div_2);
    };
    let $0 = $.derived(() => compositeChart().dialog());
    Dialog(node_5, {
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
        var node_7 = $.first_child(fragment_4);
        {
          var consequent_3 = ($$anchor3) => {
            var div_3 = root_5();
            var node_8 = $.child(div_3);
            plot(node_8, () => true);
            var node_9 = $.sibling(node_8);
            legendContent(node_9);
            $.reset(div_3);
            $.append($$anchor3, div_3);
          };
          $.if(node_7, ($$render) => {
            if (expanded()) $$render(consequent_3);
          });
        }
        $.append($$anchor2, fragment_4);
      },
      $$slots: { header: true, default: true }
    });
  }
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(figure, "aria-label", $$props.label);
      $.set_class(figure, 1, $0);
      $.set_class(figcaption, 1, $1);
      $.set_text(text_2, $$props.label);
      $.set_text(text_5, `Explore data (${$$props.data.length ?? ""})`);
      $.set_text(text_6, `${$$props.label ?? ""} data`);
    },
    [
      () => $.clsx(styles.root({
        class: `${$$props.height === "fill" ? "h-full" : ""} ${$$props.class ?? ""}`
      })),
      () => $.clsx(styles.toolbar())
    ]
  );
  $.append($$anchor, fragment_2);
  $.pop();
}
$.delegate(["click"]);
export {
  DonutChart as default
};
