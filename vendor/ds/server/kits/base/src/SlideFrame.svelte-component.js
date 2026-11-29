import * as $ from "svelte/internal/server";
import { slideFrame } from "./slide-frame.variants.js";
function SlideFrame($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><div data-slide-stage=""${$.attr_class($.clsx(slots().stage()))}><div data-slide-safe-area=""${$.attr_class($.clsx(slots().safeArea()))}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></div> `);
    if (number !== void 0) {
      $$renderer2.push(`<!--[0--><p data-slide-number-label=""${$.attr_class($.clsx(slots().number()))}><span class="sr-only">${$.escape(position())}</span> <span aria-hidden="true">${$.escape(glyphs())}</span></p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
export {
  SlideFrame as default
};
