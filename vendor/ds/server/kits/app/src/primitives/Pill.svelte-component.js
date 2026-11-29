import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { pill, pillDismiss } from "./pill.variants.js";
function Pill($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    children?.($$renderer2);
    $$renderer2.push(`<!----> `);
    if (dismiss()) {
      $$renderer2.push(`<!--[0--><button type="button" data-pill-dismiss=""${$.attr_class($.clsx(quietControl({ ink: "inherit", class: pillDismiss() })))}${$.attr("aria-label", dismissLabel)}><span aria-hidden="true">\xD7</span></button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></span>`);
  });
}
export {
  Pill as default
};
