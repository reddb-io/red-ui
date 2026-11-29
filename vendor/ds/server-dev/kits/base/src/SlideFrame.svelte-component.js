SlideFrame[$.FILENAME] = "kits/base/src/SlideFrame.svelte";
import * as $ from "svelte/internal/server";
import { slideFrame } from "./slide-frame.variants.js";
function SlideFrame($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        label,
        number,
        total,
        surface = "background",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(() => slideFrame({ surface }));
      const position = $.derived(() => total === void 0 ? `Slide ${number}` : `Slide ${number} of ${total}`);
      const glyphs = $.derived(() => total === void 0 ? `${number}` : `${number} / ${total}`);
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        role: "group",
        "aria-roledescription": "slide",
        "aria-label": label,
        "data-slide-frame": true,
        "data-slide-surface": surface,
        "data-slide-number": number,
        "data-slide-total": total,
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 41, 0);
      $$renderer2.push(`<div data-slide-stage=""${$.attr_class($.clsx(slots().stage()))}>`);
      $.push_element($$renderer2, "div", 52, 2);
      $$renderer2.push(`<div data-slide-safe-area=""${$.attr_class($.clsx(slots().safeArea()))}>`);
      $.push_element($$renderer2, "div", 53, 4);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (number !== void 0) {
        $$renderer2.push(`<!--[0--><p data-slide-number-label=""${$.attr_class($.clsx(slots().number()))}>`);
        $.push_element($$renderer2, "p", 57, 6);
        $$renderer2.push(`<span class="sr-only">`);
        $.push_element($$renderer2, "span", 58, 8);
        $$renderer2.push(`${$.escape(position())}</span>`);
        $.pop_element();
        $$renderer2.push(` <span aria-hidden="true">`);
        $.push_element($$renderer2, "span", 59, 8);
        $$renderer2.push(`${$.escape(glyphs())}</span>`);
        $.pop_element();
        $$renderer2.push(`</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
    },
    SlideFrame
  );
}
SlideFrame.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SlideFrame_default = SlideFrame;
export {
  SlideFrame_default as default
};
