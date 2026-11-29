import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { warnDeprecated } from "./deprecation.js";
import { statusIndicator } from "./status-indicator.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "tone",
  "status",
  "showLabel",
  "class"
]);
var root = $.from_html(`<span><span data-status-mark="" aria-hidden="true"></span> <span data-status-label=""> </span></span>`);
function StatusIndicator($$anchor, $$props) {
  $.push($$props, true);
  const showLabel = $.prop($$props, "showLabel", 3, true), rest = $.rest_props($$props, rest_excludes);
  const resolvedTone = $.derived(() => $$props.tone ?? $$props.status ?? "neutral");
  const slots = $.derived(() => statusIndicator({ tone: $.get(resolvedTone), labelled: showLabel() }));
  $.user_effect(() => {
    if ($$props.status !== void 0) warnDeprecated("StatusIndicator", `status="${$$props.status}"`, `tone="${$$props.status}"`);
  });
  var span = root();
  $.attribute_effect(
    span,
    ($0) => ({
      ...rest,
      class: $0,
      "data-status-indicator": true,
      "data-tone": $.get(resolvedTone),
      "data-status": $.get(resolvedTone)
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var span_1 = $.child(span);
  var span_2 = $.sibling(span_1, 2);
  var text = $.only_child(span_2, true);
  $.reset(span);
  $.template_effect(
    ($0, $1) => {
      $.set_class(span_1, 1, $0);
      $.set_class(span_2, 1, $1);
      $.set_text(text, $$props.label);
    },
    [
      () => $.clsx($.get(slots).mark()),
      () => $.clsx($.get(slots).label())
    ]
  );
  $.append($$anchor, span);
  $.pop();
}
export {
  StatusIndicator as default
};
