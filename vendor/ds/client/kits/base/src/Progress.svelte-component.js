import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { formatPercent, isDeterminate, normalizeRange } from "./progress.behavior.js";
import { progress } from "./progress.variants.js";
import { segmentGeometry } from "./core/segments.js";
import { segments as segmentStyles } from "./segments.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "value",
  "min",
  "max",
  "label",
  "summary",
  "formatValue",
  "tone",
  "segments",
  "segmentColumns",
  "class"
]);
var root = $.from_html(`<div data-progress-summary="" aria-hidden="true"><span> </span> <span> </span></div>`);
var root_1 = $.from_html(`<div><div data-segment-fill=""></div></div>`);
var root_2 = $.from_html(`<div data-progress-track="" data-segmented="" aria-hidden="true"></div>`);
var root_3 = $.from_html(`<div data-progress-track="" aria-hidden="true"><div data-progress-indicator=""></div></div>`);
var root_4 = $.from_html(`<div><!> <!></div>`);
function Progress($$anchor, $$props) {
  $.push($$props, true);
  const min = $.prop($$props, "min", 3, 0), max = $.prop($$props, "max", 3, 100), label = $.prop($$props, "label", 3, "Progress"), summary = $.prop($$props, "summary", 3, false), tone = $.prop($$props, "tone", 3, "neutral"), rest = $.rest_props($$props, rest_excludes);
  const determinate = $.derived(() => isDeterminate($$props.value));
  const range = $.derived(() => normalizeRange(isDeterminate($$props.value) ? $$props.value : min(), min(), max()));
  const valueText = $.derived(() => $.get(determinate) ? $$props.formatValue?.($.get(range).value) ?? formatPercent($.get(range)) : "In progress");
  const slots = $.derived(() => progress({ tone: tone(), indeterminate: !$.get(determinate) }));
  const discrete = $.derived(() => $$props.segments === void 0 ? void 0 : segmentGeometry($$props.segments, $.get(range).percent, $$props.segmentColumns));
  const discreteSlots = segmentStyles();
  var div = root_4();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-progress": true,
      "data-state": $.get(determinate) ? "determinate" : "indeterminate",
      class: $0,
      role: "progressbar",
      "aria-label": label(),
      "aria-valuemin": $.get(range).min,
      "aria-valuemax": $.get(range).max,
      "aria-valuenow": $.get(determinate) ? $.get(range).value : void 0,
      "aria-valuetext": $.get(valueText)
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root();
      var span = $.child(div_1);
      var text = $.only_child(span, true);
      var span_1 = $.sibling(span, 2);
      var text_1 = $.only_child(span_1, true);
      $.reset(div_1);
      $.template_effect(
        ($0, $1, $2) => {
          $.set_class(div_1, 1, $0);
          $.set_class(span, 1, $1);
          $.set_text(text, label());
          $.set_class(span_1, 1, $2);
          $.set_text(text_1, $.get(valueText));
        },
        [
          () => $.clsx($.get(slots).summary()),
          () => $.clsx($.get(slots).label()),
          () => $.clsx($.get(slots).value())
        ]
      );
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if (summary()) $$render(consequent);
    });
  }
  var node_1 = $.sibling(node, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var div_2 = root_2();
      let styles;
      $.each(div_2, 21, () => $.get(discrete).fills, $.index, ($$anchor3, fill) => {
        var div_3 = root_1();
        var div_4 = $.child(div_3);
        let styles_1;
        $.reset(div_3);
        $.template_effect(
          ($0, $1) => {
            $.set_class(div_3, 1, $0);
            $.set_class(div_4, 1, $1);
            styles_1 = $.set_style(div_4, "", styles_1, { width: `${$.get(fill)}%` });
          },
          [
            () => $.clsx(discreteSlots.cell()),
            () => $.clsx($.get(slots).indicator({ class: discreteSlots.fill() }))
          ]
        );
        $.append($$anchor3, div_3);
      });
      $.reset(div_2);
      $.template_effect(
        ($0) => {
          $.set_attribute(div_2, "data-aggregated", $.get(discrete).aggregated || void 0);
          $.set_class(div_2, 1, $0);
          styles = $.set_style(div_2, "", styles, {
            "grid-template-columns": `repeat(${$.get(discrete).columns}, minmax(0, 1fr))`
          });
        },
        [() => $.clsx(discreteSlots.track())]
      );
      $.append($$anchor2, div_2);
    };
    var alternate = ($$anchor2) => {
      var div_5 = root_3();
      var div_6 = $.child(div_5);
      let styles_2;
      $.reset(div_5);
      $.template_effect(
        ($0, $1) => {
          $.set_class(div_5, 1, $0);
          $.set_class(div_6, 1, $1);
          styles_2 = $.set_style(div_6, "", styles_2, {
            width: $.get(determinate) ? `${$.get(range).percent}%` : void 0
          });
        },
        [
          () => $.clsx($.get(slots).track()),
          () => $.clsx($.get(slots).indicator())
        ]
      );
      $.append($$anchor2, div_5);
    };
    $.if(node_1, ($$render) => {
      if ($.get(discrete) && $.get(determinate)) $$render(consequent_1);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  Progress as default
};
