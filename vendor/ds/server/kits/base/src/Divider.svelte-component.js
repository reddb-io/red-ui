import * as $ from "svelte/internal/server";
import { divider } from "./divider.variants.js";
function Divider($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      orientation = "horizontal",
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-divider": true,
      role: "separator",
      "aria-orientation": orientation,
      class: $.clsx(divider({ orientation, class: className }))
    })}></div>`);
  });
}
export {
  Divider as default
};
