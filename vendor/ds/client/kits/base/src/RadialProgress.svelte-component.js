import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { ringThickness } from "./core/radial.js";
import { tokenColor } from "./core/color-token.js";
import { formatPercent, isDeterminate, normalizeRange } from "./progress.behavior.js";
import { radialProgress } from "./radial-progress.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "value",
  "min",
  "max",
  "label",
  "size",
  "formatValue",
  "tone",
  "thickness",
  "color",
  "diameter",
  "center",
  "class"
]);
var root = $.from_html(`<div data-radial-center="" class="absolute grid place-items-center overflow-hidden"><!></div>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<div><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18"></circle><circle cx="18" cy="18" pathLength="100" stroke-linecap="round"></circle></svg> <!></div>`);
function RadialProgress($$anchor, $$props) {
  $.push($$props, true);
  const min = $.prop($$props, "min", 3, 0), max = $.prop($$props, "max", 3, 100), label = $.prop($$props, "label", 3, "Progress"), size = $.prop($$props, "size", 3, "md"), tone = $.prop($$props, "tone", 3, "neutral"), thickness = $.prop($$props, "thickness", 3, 3 / 17), rest = $.rest_props($$props, rest_excludes);
  const stroke = $.derived(() => ringThickness(thickness()) * 17);
  const paint = $.derived(() => tokenColor($$props.color, "currentColor"));
  const determinate = $.derived(() => isDeterminate($$props.value));
  const range = $.derived(() => normalizeRange(isDeterminate($$props.value) ? $$props.value : min(), min(), max()));
  const reading = $.derived(() => ({
    value: $.get(range).value,
    percent: $.get(range).percent,
    determinate: $.get(determinate)
  }));
  const valueText = $.derived(() => $.get(determinate) ? $$props.formatValue?.($.get(range).value) ?? formatPercent($.get(range)) : "In progress");
  const slots = $.derived(() => radialProgress({
    size: size(),
    tone: tone(),
    indeterminate: !$.get(determinate)
  }));
  var div = root_2();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-radial-progress": true,
      "data-state": $.get(determinate) ? "determinate" : "indeterminate",
      class: $0,
      role: "progressbar",
      "aria-label": label(),
      "aria-valuemin": $.get(range).min,
      "aria-valuemax": $.get(range).max,
      "aria-valuenow": $.get(determinate) ? $.get(range).value : void 0,
      "aria-valuetext": $.get(valueText),
      [$.STYLE]: {
        width: $$props.diameter === void 0 ? void 0 : `${$$props.diameter}px`,
        height: $$props.diameter === void 0 ? void 0 : `${$$props.diameter}px`
      }
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var svg = $.child(div);
  var circle = $.child(svg);
  var circle_1 = $.sibling(circle);
  let styles;
  $.reset(svg);
  var node = $.sibling(svg, 2);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root();
      let styles_1;
      var node_1 = $.child(div_1);
      $.snippet(node_1, () => $$props.center, () => $.get(reading));
      $.reset(div_1);
      $.template_effect(() => styles_1 = $.set_style(div_1, "", styles_1, {
        width: `${(1 - thickness()) * 94}%`,
        height: `${(1 - thickness()) * 94}%`
      }));
      $.append($$anchor2, div_1);
    };
    var alternate = ($$anchor2) => {
      var span = root_1();
      var text = $.only_child(span, true);
      $.template_effect(
        ($0) => {
          $.set_class(span, 1, $0);
          $.set_text(text, $.get(valueText));
        },
        [() => $.clsx($.get(slots).value())]
      );
      $.append($$anchor2, span);
    };
    $.if(node, ($$render) => {
      if ($$props.center) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(svg, 0, $0);
      $.set_class(circle, 0, $1);
      $.set_attribute(circle, "r", 17 - $.get(stroke) / 2);
      $.set_attribute(circle, "stroke-width", $.get(stroke));
      $.set_class(circle_1, 0, $2);
      $.set_attribute(circle_1, "r", 17 - $.get(stroke) / 2);
      $.set_attribute(circle_1, "stroke-width", $.get(stroke));
      $.set_attribute(circle_1, "stroke-dasharray", $.get(determinate) ? 100 : 25);
      $.set_attribute(circle_1, "stroke-dashoffset", $.get(determinate) ? 100 - $.get(range).percent : 0);
      styles = $.set_style(circle_1, "", styles, { stroke: $$props.color ? $.get(paint) : void 0 });
    },
    [
      () => $.clsx($.get(slots).svg()),
      () => $.clsx($.get(slots).track()),
      () => $.clsx($.get(slots).indicator())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  RadialProgress as default
};
