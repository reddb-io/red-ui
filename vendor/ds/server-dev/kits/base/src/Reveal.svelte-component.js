Reveal[$.FILENAME] = "kits/base/src/Reveal.svelte";
import * as $ from "svelte/internal/server";
import { reveal } from "./reveal.variants.js";
import { initialRevealState, revealDelay } from "./core/reveal.js";
function Reveal($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        direction = "up",
        delay = 0,
        debug = false,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      let element = void 0;
      let motionState = initialRevealState();
      const wait = $.derived(() => revealDelay(delay));
      $$renderer2.push(`<div${$.attributes(
        {
          ...rest,
          class: $.clsx(reveal({
            direction,
            path: motionState.path,
            entered: motionState.entered,
            debug,
            class: className
          })),
          "data-reveal": true,
          "data-reveal-path": motionState.path,
          "data-reveal-motion": motionState.reducedMotion ? "fade" : "position-and-fade",
          "data-reveal-direction": direction,
          "data-reveal-delay": wait(),
          "data-reveal-debug": debug ? "" : void 0,
          "data-reveal-entered": motionState.entered ? "" : void 0
        },
        void 0,
        void 0,
        {
          "--reveal-delay": `${wait()}ms`,
          "--reveal-x": motionState.reducedMotion ? "0px" : void 0,
          "--reveal-y": motionState.reducedMotion ? "0px" : void 0
        }
      )}>`);
      $.push_element($$renderer2, "div", 28, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    Reveal
  );
}
Reveal.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Reveal_default = Reveal;
export {
  Reveal_default as default
};
