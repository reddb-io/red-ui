import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { circularFocus, circularModel } from "../core/circular-chart.js";
import Canvas from "./ChartCanvas.svelte-component.js";
import Mark from "./VisualizationMark.svelte-component.js";
import { RadialContent } from "@reddb-io/design-system/base";
var root = $.from_svg(`<path></path>`);
var root_1 = $.from_svg(`<text text-anchor="middle" dominant-baseline="middle" fill="var(--reddb-color-foreground)" stroke="var(--reddb-color-background)" stroke-width="3" paint-order="stroke" class="pointer-events-none text-caption"> </text>`);
var root_2 = $.from_svg(`<!><!>`, 1);
var root_3 = $.from_html(`<div data-donut-center="" class="pointer-events-none absolute grid place-items-center overflow-hidden"><!></div>`);
var root_4 = $.from_html(`<span data-circular-empty="" class="absolute text-caption text-ink-muted">No contributions</span>`);
var root_5 = $.from_html(`<div role="group" data-circular-plot="" class="relative grid min-h-0 min-w-0 flex-1 place-items-center"><!> <!> <!></div>`);
function CircularPlot($$anchor, $$props) {
  $.push($$props, true);
  let width = $.state(640);
  let measuredHeight = $.state(320);
  const model = $.derived(() => circularModel($$props.data, $$props.thickness, $$props.selected, $$props.palette));
  const diameter = $.derived(() => Math.max(1, Math.min($.get(width), $.get(measuredHeight)) - 16));
  const centerSize = $.derived(() => $.get(diameter) * (1 - ($$props.thickness ?? 1)) * 0.9);
  var div = root_5();
  let styles;
  var node = $.child(div);
  Canvas(node, {
    get width() {
      return $.get(width);
    },
    get height() {
      return $.get(measuredHeight);
    },
    get label() {
      return $$props.label;
    },
    children: ($$anchor2, $$slotProps) => {
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      $.each(node_1, 17, () => $.get(model).slices.filter((slice) => slice.path), (slice) => slice.id, ($$anchor3, slice) => {
        var fragment_1 = root_2();
        var node_2 = $.first_child(fragment_1);
        {
          let $0 = $.derived(() => `${$.get(slice).label}: ${$$props.format($.get(slice).value)} (${($.get(slice).fraction * 100).toFixed(1)}%)`);
          let $1 = $.derived(() => $$props.selected ?? "");
          Mark(node_2, {
            get id() {
              return $.get(slice).id;
            },
            get label() {
              return $.get($0);
            },
            get selected() {
              return $.get($1);
            },
            get onselect() {
              return $$props.onselect;
            },
            children: ($$anchor4, $$slotProps2) => {
              var path = root();
              $.template_effect(() => {
                $.set_attribute(path, "data-slice", $.get(slice).id);
                $.set_attribute(path, "d", $.get(slice).path);
                $.set_attribute(path, "transform", `translate(${$.get(width) / 2} ${$.get(measuredHeight) / 2}) scale(${$.get(diameter) / 200})`);
                $.set_attribute(path, "fill", $.get(slice).paint);
                $.set_attribute(path, "stroke", $$props.selected === $.get(slice).id ? "var(--reddb-color-foreground)" : "var(--reddb-color-background)");
                $.set_attribute(path, "stroke-width", $$props.selected === $.get(slice).id ? 2 : 1);
              });
              $.append($$anchor4, path);
            },
            $$slots: { default: true }
          });
        }
        var node_3 = $.sibling(node_2);
        {
          var consequent = ($$anchor4) => {
            var text = root_1();
            var text_1 = $.only_child(text, true);
            $.template_effect(
              ($0) => {
                $.set_attribute(text, "x", $.get(width) / 2 + $.get(slice).centroid[0] * $.get(diameter) / 200);
                $.set_attribute(text, "y", $.get(measuredHeight) / 2 + $.get(slice).centroid[1] * $.get(diameter) / 200);
                $.set_text(text_1, $0);
              },
              [
                () => $$props.labels === "percent" ? `${($.get(slice).fraction * 100).toFixed(0)}%` : $$props.format($.get(slice).value)
              ]
            );
            $.append($$anchor4, text);
          };
          $.if(node_3, ($$render) => {
            if ($$props.labels !== "none" && $.get(slice).fraction >= 0.08 && $.get(diameter) >= 160) $$render(consequent);
          });
        }
        $.append($$anchor3, fragment_1);
      });
      $.append($$anchor2, fragment);
    },
    $$slots: { default: true }
  });
  var node_4 = $.sibling(node, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var div_1 = root_3();
      let styles_1;
      var node_5 = $.child(div_1);
      {
        var consequent_1 = ($$anchor3) => {
          var fragment_2 = $.comment();
          var node_6 = $.first_child(fragment_2);
          $.snippet(node_6, () => $$props.center, () => $.get(model).reading);
          $.append($$anchor3, fragment_2);
        };
        var alternate = ($$anchor3) => {
          {
            let $0 = $.derived(() => $.get(model).reading.total ? $.get(model).reading.selected?.label ?? "Total" : "No contributions");
            let $1 = $.derived(() => $$props.format($.get(model).reading.value));
            RadialContent($$anchor3, {
              get title() {
                return $.get($0);
              },
              get value() {
                return $.get($1);
              }
            });
          }
        };
        $.if(node_5, ($$render) => {
          if ($$props.center) $$render(consequent_1);
          else $$render(alternate, -1);
        });
      }
      $.reset(div_1);
      $.template_effect(() => styles_1 = $.set_style(div_1, "", styles_1, {
        width: `${$.get(centerSize)}px`,
        height: `${$.get(centerSize)}px`
      }));
      $.append($$anchor2, div_1);
    };
    $.if(node_4, ($$render) => {
      if ($$props.thickness !== void 0) $$render(consequent_2);
    });
  }
  var node_7 = $.sibling(node_4, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var span = root_4();
      $.append($$anchor2, span);
    };
    $.if(node_7, ($$render) => {
      if (!$.get(model).reading.total && $$props.thickness === void 0) $$render(consequent_3);
    });
  }
  $.reset(div);
  $.template_effect(() => {
    $.set_attribute(div, "aria-label", `${$$props.label} slices`);
    styles = $.set_style(div, "", styles, { height: $$props.height });
  });
  $.delegated("keydown", div, function(...$$args) {
    circularFocus?.apply(this, $$args);
  });
  $.bind_element_size(div, "clientWidth", ($$value) => $.set(width, $$value));
  $.bind_element_size(div, "clientHeight", ($$value) => $.set(measuredHeight, $$value));
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["keydown"]);
export {
  CircularPlot as default
};
