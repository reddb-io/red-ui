import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { audioLevel, audioWaveform } from "./core/audio.js";
import { audioMeter } from "./audio-meter.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "value",
  "label",
  "mode",
  "samples",
  "compact",
  "class"
]);
var root = $.from_html(`<div aria-hidden="true"><span> </span><span> </span></div>`);
var root_1 = $.from_svg(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 H100" fill="none" stroke="currentColor" opacity="0.25" vector-effect="non-scaling-stroke"></path><polyline fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"></polyline></svg>`);
var root_2 = $.from_html(`<span data-audio-segment=""></span>`);
var root_3 = $.from_html(`<div aria-hidden="true"></div>`);
var root_4 = $.from_html(`<div><!> <!></div>`);
function AudioMeter($$anchor, $$props) {
  $.push($$props, true);
  const label = $.prop($$props, "label", 3, "Input level"), mode = $.prop($$props, "mode", 3, "level"), samples = $.prop($$props, "samples", 19, () => []), compact = $.prop($$props, "compact", 3, false), rest = $.rest_props($$props, rest_excludes);
  const level = $.derived(() => audioLevel($$props.value));
  const slots = $.derived(() => audioMeter({ compact: compact() }));
  const points = $.derived(() => audioWaveform(samples()));
  var div = root_4();
  $.attribute_effect(
    div,
    ($0, $1, $2) => ({
      ...rest,
      "data-audio-meter": true,
      "data-mode": mode(),
      class: $0,
      role: "meter",
      "aria-label": label(),
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": $1,
      "aria-valuetext": $2
    }),
    [
      () => $.get(slots).root({ class: $$props.class }),
      () => Math.round($.get(level) * 100),
      () => `${Math.round($.get(level) * 100)}%`
    ]
  );
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root();
      var span = $.child(div_1);
      var text = $.only_child(span, true);
      var span_1 = $.sibling(span);
      var text_1 = $.only_child(span_1);
      $.reset(div_1);
      $.template_effect(
        ($0, $1, $2) => {
          $.set_class(div_1, 1, $0);
          $.set_text(text, label());
          $.set_class(span_1, 1, $1);
          $.set_text(text_1, `${$2 ?? ""}%`);
        },
        [
          () => $.clsx($.get(slots).summary()),
          () => $.clsx($.get(slots).value()),
          () => Math.round($.get(level) * 100)
        ]
      );
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if (!compact()) $$render(consequent);
    });
  }
  var node_1 = $.sibling(node, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var svg = root_1();
      var polyline = $.sibling($.child(svg));
      $.reset(svg);
      $.template_effect(
        ($0) => {
          $.set_class(svg, 0, $0);
          $.set_attribute(polyline, "points", $.get(points));
        },
        [() => $.clsx($.get(slots).waveform())]
      );
      $.append($$anchor2, svg);
    };
    var alternate = ($$anchor2) => {
      var div_2 = root_3();
      $.each(div_2, 21, () => Array(compact() ? 6 : 20), $.index, ($$anchor3, _, i) => {
        var span_2 = root_2();
        $.template_effect(($0) => $.set_class(span_2, 1, $0), [
          () => $.clsx($.get(slots).segment({
            class: $.get(level) * (compact() ? 6 : 20) > i ? i >= (compact() ? 5 : 18) ? "bg-feedback-danger-foreground" : i >= (compact() ? 4 : 15) ? "bg-feedback-warning-foreground" : "bg-feedback-success-foreground" : ""
          }))
        ]);
        $.append($$anchor3, span_2);
      });
      $.reset(div_2);
      $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx($.get(slots).track())]);
      $.append($$anchor2, div_2);
    };
    $.if(node_1, ($$render) => {
      if (mode() === "waveform") $$render(consequent_1);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  AudioMeter as default
};
