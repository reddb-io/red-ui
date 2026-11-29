import * as $ from "svelte/internal/server";
import { eyebrow } from "./eyebrow.variants.js";
function Eyebrow($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      as = "p",
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $.element(
      $$renderer2,
      as,
      () => {
        $$renderer2.push(`${$.attributes({
          ...rest,
          "data-eyebrow": true,
          "data-type-role": "eyebrow",
          class: $.clsx(eyebrow({ class: className }))
        })}`);
      },
      () => {
        children($$renderer2);
        $$renderer2.push(`<!---->`);
      }
    );
  });
}
export {
  Eyebrow as default
};
