import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { NODE_STATUS_TONES, nodeBadge } from "./node-badge.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "name",
  "status",
  "showStatus",
  "class"
]);
var root = $.from_html(`<span><span aria-hidden="true"></span> <span> </span> <span> </span></span>`);
function NodeBadge($$anchor, $$props) {
  $.push($$props, true);
  const status = $.prop($$props, "status", 3, "unknown"), showStatus = $.prop($$props, "showStatus", 3, true), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => nodeBadge({ status: status(), labelled: showStatus() }));
  const tone = $.derived(() => NODE_STATUS_TONES[status()]);
  var span = root();
  $.attribute_effect(
    span,
    ($0) => ({
      ...rest,
      class: $0,
      "data-node-status": status(),
      "data-tone": $.get(tone)
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var span_1 = $.child(span);
  var span_2 = $.sibling(span_1, 2);
  var text = $.only_child(span_2, true);
  var span_3 = $.sibling(span_2, 2);
  var text_1 = $.only_child(span_3, true);
  $.reset(span);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(span_1, 1, $0);
      $.set_class(span_2, 1, $1);
      $.set_text(text, $$props.name);
      $.set_class(span_3, 1, $2);
      $.set_text(text_1, status());
    },
    [
      () => $.clsx($.get(slots).dot()),
      () => $.clsx($.get(slots).name()),
      () => $.clsx($.get(slots).status())
    ]
  );
  $.append($$anchor, span);
  $.pop();
}
export {
  NodeBadge as default
};
