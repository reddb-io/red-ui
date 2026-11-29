import * as $ from "svelte/internal/server";
import { controlGroup } from "./control-group.variants.js";
function ControlGroup($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      orientation = "horizontal",
      ref = void 0,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      role: "group",
      "aria-label": label,
      "data-orientation": orientation,
      class: $.clsx(controlGroup({ orientation, class: className }))
    })}>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></div>`);
    $.bind_props($$props, { ref });
  });
}
export {
  ControlGroup as default
};
