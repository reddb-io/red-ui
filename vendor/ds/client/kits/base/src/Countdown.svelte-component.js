import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { durationAttribute, formatDuration, normalizeRemaining } from "./countdown.behavior.js";
import { countdown } from "./countdown.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "remaining",
  "label",
  "completeLabel",
  "formatValue",
  "class"
]);
var root = $.from_html(`<div><span data-countdown-label=""> </span> <time> </time></div>`);
function Countdown($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Time remaining"), completeLabel = $.prop($$props, "completeLabel", 3, "Complete"), formatValue = $.prop($$props, "formatValue", 3, formatDuration), rest = $.rest_props($$props, rest_excludes);
  const seconds = $.derived(() => normalizeRemaining($$props.remaining));
  const complete = $.derived(() => $.get(seconds) === 0);
  const slots = $.derived(countdown);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-countdown": true,
      "data-state": $.get(complete) ? "complete" : "running",
      role: $.get(complete) ? "status" : "timer",
      "aria-live": $.get(complete) ? "polite" : "off",
      "aria-atomic": "true",
      class: $0
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var span = $.child(div);
  var text = $.only_child(span, true);
  var time = $.sibling(span, 2);
  var text_1 = $.only_child(time, true);
  $.reset(div);
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_class(span, 1, $0);
      $.set_text(text, label());
      $.set_attribute(time, "datetime", $1);
      $.set_class(time, 1, $2);
      $.set_text(text_1, $3);
    },
    [
      () => $.clsx($.get(slots).label()),
      () => durationAttribute($.get(seconds)),
      () => $.clsx($.get(slots).value()),
      () => $.get(complete) ? completeLabel() : formatValue()($.get(seconds))
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  Countdown as default
};
