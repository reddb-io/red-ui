ControlGroup[$.FILENAME] = "kits/base/src/ControlGroup.svelte";
import * as $ from "svelte/internal/server";
import { controlGroup } from "./control-group.variants.js";
function ControlGroup($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 33, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $.bind_props($$props, { ref });
    },
    ControlGroup
  );
}
ControlGroup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ControlGroup_default = ControlGroup;
export {
  ControlGroup_default as default
};
