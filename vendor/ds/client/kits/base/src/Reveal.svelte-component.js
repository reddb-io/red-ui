import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { reveal } from "./reveal.variants.js";
import { initialRevealState, mountReveal, revealDelay } from "./core/reveal.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "direction",
  "delay",
  "debug",
  "class",
  "children"
]);
var root = $.from_html(`<div><!></div>`);
function Reveal($$anchor, $$props) {
  $.push($$props, true);
  const direction = $.prop($$props, "direction", 3, "up"), delay = $.prop($$props, "delay", 3, 0), debug = $.prop($$props, "debug", 3, false), rest = $.rest_props($$props, rest_excludes);
  let element = $.state(void 0);
  let motionState = $.state($.proxy(initialRevealState()));
  const wait = $.derived(() => revealDelay(delay()));
  $.user_effect(() => {
    if ($.get(element)) return mountReveal($.get(element), direction(), $.get(wait), (next) => {
      $.set(motionState, next, true);
    });
  });
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      class: $0,
      "data-reveal": true,
      "data-reveal-path": $.get(motionState).path,
      "data-reveal-motion": $.get(motionState).reducedMotion ? "fade" : "position-and-fade",
      "data-reveal-direction": direction(),
      "data-reveal-delay": $.get(wait),
      "data-reveal-debug": debug() ? "" : void 0,
      "data-reveal-entered": $.get(motionState).entered ? "" : void 0,
      [$.STYLE]: {
        "--reveal-delay": `${$.get(wait)}ms`,
        "--reveal-x": $.get(motionState).reducedMotion ? "0px" : void 0,
        "--reveal-y": $.get(motionState).reducedMotion ? "0px" : void 0
      }
    }),
    [
      () => reveal({
        direction: direction(),
        path: $.get(motionState).path,
        entered: $.get(motionState).entered,
        debug: debug(),
        class: $$props.class
      })
    ]
  );
  var node = $.child(div);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(element, $$value), () => $.get(element));
  $.append($$anchor, div);
  $.pop();
}
export {
  Reveal as default
};
