import * as $ from "svelte/internal/server";
import { link } from "./link.variants.js";
function Link($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const { href, class: className, children, $$slots, $$events, ...rest } = $$props;
    $$renderer2.push(`<a${$.attributes({
      ...rest,
      href,
      "data-link": true,
      class: $.clsx(link({ class: className }))
    })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></a>`);
  });
}
export {
  Link as default
};
