import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import {
  SPLIT_BOUNDS,
  clampFraction,
  fractionAt,
  fractionForKey,
  percentOf,
  separatorOrientation
} from "./split-view.behavior.js";
import { splitView } from "./split-view.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "orientation",
  "fraction",
  "onfractionchange",
  "min",
  "max",
  "label",
  "start",
  "end",
  "class"
]);
var root = $.from_html(`<div><div><!></div>  <div data-split-view-divider="" role="separator" tabindex="0"></div> <div><!></div></div>`);
function SplitView($$anchor, $$props) {
  $.push($$props, true);
  let orientation = $.prop($$props, "orientation", 3, "horizontal"), fraction = $.prop($$props, "fraction", 15, 0.5), min = $.prop($$props, "min", 19, () => SPLIT_BOUNDS.min), max = $.prop($$props, "max", 19, () => SPLIT_BOUNDS.max), label = $.prop($$props, "label", 3, "Resize panes"), rest = $.rest_props($$props, rest_excludes);
  let container = $.state(void 0);
  let dragging = $.state(false);
  const bounds = $.derived(() => ({ min: min(), max: max() }));
  const position = $.derived(() => clampFraction(fraction(), $.get(bounds)));
  const slots = $.derived(() => splitView({ orientation: orientation(), dragging: $.get(dragging) }));
  function grab(event) {
    $.set(dragging, true);
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
    }
  }
  function move(event) {
    if (!$.get(dragging) || !$.get(container)) return;
    const box = $.get(container).getBoundingClientRect();
    const next = orientation() === "horizontal" ? fractionAt(event.clientX - box.left, box.width, $.get(bounds)) : fractionAt(event.clientY - box.top, box.height, $.get(bounds));
    if (next === null) return;
    commit(next);
  }
  function commit(next) {
    if (next === fraction()) return;
    fraction(next);
    $$props.onfractionchange?.(next);
  }
  function release() {
    $.set(dragging, false);
  }
  function key(event) {
    const next = fractionForKey(event.key, $.get(position), orientation(), $.get(bounds));
    if (next === null) return;
    event.preventDefault();
    commit(next);
  }
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      class: $0,
      "data-orientation": orientation(),
      onpointermove: move,
      onpointerup: release,
      onpointercancel: release
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var div_1 = $.child(div);
  var node = $.child(div_1);
  $.snippet(node, () => $$props.start ?? $.noop);
  $.reset(div_1);
  var div_2 = $.sibling(div_1, 2);
  var div_3 = $.sibling(div_2, 2);
  var node_1 = $.child(div_3);
  $.snippet(node_1, () => $$props.end ?? $.noop);
  $.reset(div_3);
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(container, $$value), () => $.get(container));
  $.template_effect(
    ($0, $1, $2, $3, $4, $5, $6, $7, $8) => {
      $.set_class(div_1, 1, $0);
      $.set_style(div_1, `flex-basis: ${$1 ?? ""}`);
      $.set_class(div_2, 1, $2);
      $.set_attribute(div_2, "aria-label", label());
      $.set_attribute(div_2, "aria-orientation", $3);
      $.set_attribute(div_2, "aria-valuenow", $4);
      $.set_attribute(div_2, "aria-valuemin", $5);
      $.set_attribute(div_2, "aria-valuemax", $6);
      $.set_class(div_3, 1, $7);
      $.set_style(div_3, `flex-basis: ${$8 ?? ""}`);
    },
    [
      () => $.clsx($.get(slots).pane()),
      () => percentOf($.get(position)),
      () => $.clsx($.get(slots).divider()),
      () => separatorOrientation(orientation()),
      () => Math.round($.get(position) * 100),
      () => Math.round(clampFraction(min(), $.get(bounds)) * 100),
      () => Math.round(clampFraction(max(), $.get(bounds)) * 100),
      () => $.clsx($.get(slots).pane()),
      () => percentOf(1 - $.get(position))
    ]
  );
  $.delegated("pointerdown", div_2, grab);
  $.event("lostpointercapture", div_2, release);
  $.delegated("keydown", div_2, key);
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["pointerdown", "keydown"]);
export {
  SplitView as default
};
