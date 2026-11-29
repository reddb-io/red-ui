import * as $ from "svelte/internal/server";
import { defaultTextInk, text } from "./text.variants.js";
function Text($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      role = "body",
      ink,
      tone,
      as = "p",
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const resolvedInk = $.derived(() => ink ?? tone ?? defaultTextInk(role));
    const classes = $.derived(() => text({ role, ink: resolvedInk(), class: className }));
    if (as === "span") {
      $$renderer2.push(`<!--[0--><span${$.attributes({
        ...rest,
        "data-text": true,
        "data-type-role": role,
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></span>`);
    } else if (as === "div") {
      $$renderer2.push(`<!--[1--><div${$.attributes({
        ...rest,
        "data-text": true,
        "data-type-role": role,
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else if (as === "small") {
      $$renderer2.push(`<!--[2--><small${$.attributes({
        ...rest,
        "data-text": true,
        "data-type-role": role,
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></small>`);
    } else {
      $$renderer2.push(`<!--[-1--><p${$.attributes({
        ...rest,
        "data-text": true,
        "data-type-role": role,
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></p>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
export {
  Text as default
};
