import * as $ from "svelte/internal/server";
import { deck } from "./deck.variants.js";
function Deck($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      label,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<section${$.attributes({
      ...rest,
      "aria-label": label,
      "data-deck": true,
      class: $.clsx(deck({ class: className }))
    })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></section>`);
  });
}
export {
  Deck as default
};
