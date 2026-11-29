import * as $ from "svelte/internal/server";
import { prose } from "./prose.variants.js";
function Prose($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      measure = "prose",
      striped = false,
      as = "div",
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
          "data-prose": true,
          "data-prose-measure": measure,
          class: $.clsx(prose({ measure, striped, class: className }))
        })}`);
      },
      () => {
        children?.($$renderer2);
        $$renderer2.push(`<!---->`);
      }
    );
  });
}
export {
  Prose as default
};
