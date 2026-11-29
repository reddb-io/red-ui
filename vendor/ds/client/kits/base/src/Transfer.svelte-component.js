import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { transfer } from "./transfer.variants.js";
import { transferPresentation } from "./core/operational-motion.js";
var root = $.from_html(`<span data-transfer="" aria-hidden="true"></span>`);
function Transfer($$anchor, $$props) {
  $.push($$props, true);
  let duration = $.prop($$props, "duration", 3, 400), paused = $.prop($$props, "paused", 3, false);
  let host;
  let initial = true;
  let previous;
  $.user_effect(() => {
    const key = $$props.trigger;
    if (initial) {
      initial = false;
      previous = key;
      return;
    }
    const changed = key !== previous;
    previous = key;
    if (changed && !paused() && host) return transferPresentation(host, $$props.fromId, $$props.toId, duration());
  });
  var span = root();
  $.bind_this(span, ($$value) => host = $$value, () => host);
  $.template_effect(($0) => $.set_class(span, 1, $0), [() => $.clsx(transfer())]);
  $.append($$anchor, span);
  $.pop();
}
export {
  Transfer as default
};
