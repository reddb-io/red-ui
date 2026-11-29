Text[$.FILENAME] = "kits/base/src/Text.svelte";
import * as $ from "svelte/internal/server";
import { defaultTextInk, text } from "./text.variants.js";
function Text($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
        $.push_element($$renderer2, "span", 42, 19);
        children($$renderer2);
        $$renderer2.push(`<!----></span>`);
        $.pop_element();
      } else if (as === "div") {
        $$renderer2.push(`<!--[1--><div${$.attributes({
          ...rest,
          "data-text": true,
          "data-type-role": role,
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "div", 43, 23);
        children($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else if (as === "small") {
        $$renderer2.push(`<!--[2--><small${$.attributes({
          ...rest,
          "data-text": true,
          "data-type-role": role,
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "small", 44, 25);
        children($$renderer2);
        $$renderer2.push(`<!----></small>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><p${$.attributes({
          ...rest,
          "data-text": true,
          "data-type-role": role,
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "p", 45, 7);
        children($$renderer2);
        $$renderer2.push(`<!----></p>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]-->`);
    },
    Text
  );
}
Text.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Text_default = Text;
export {
  Text_default as default
};
