Pill[$.FILENAME] = "kits/app/src/primitives/Pill.svelte";
import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { pill, pillDismiss } from "./pill.variants.js";
function Pill($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        tone = "neutral",
        variant = "tinted",
        size = "md",
        ondismiss,
        onDismiss,
        dismissLabel = "Remove",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const dismiss = $.derived(() => ondismiss ?? onDismiss);
      $$renderer2.push(`<span${$.attributes({
        ...rest,
        class: $.clsx(pill({ tone, variant, size, class: className })),
        "data-pill": true,
        "data-tone": tone,
        "data-variant": variant
      })}>`);
      $.push_element($$renderer2, "span", 65, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----> `);
      if (dismiss()) {
        $$renderer2.push(`<!--[0--><button type="button" data-pill-dismiss=""${$.attr_class($.clsx(quietControl({ ink: "inherit", class: pillDismiss() })))}${$.attr("aria-label", dismissLabel)}>`);
        $.push_element($$renderer2, "button", 74, 4);
        $$renderer2.push(`<span aria-hidden="true">`);
        $.push_element($$renderer2, "span", 78, 6);
        $$renderer2.push(`\xD7</span>`);
        $.pop_element();
        $$renderer2.push(`</button>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></span>`);
      $.pop_element();
    },
    Pill
  );
}
Pill.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Pill_default = Pill;
export {
  Pill_default as default
};
