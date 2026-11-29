import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import { switchControl } from "./switch.variants.js";
function Switch($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      help,
      error,
      required = false,
      id,
      ref = void 0,
      checked = void 0,
      class: className,
      fieldClass,
      onchange,
      oncheckedchange,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const initial = untrack(() => checked ?? rest.defaultChecked);
    let element = void 0;
    function handleChange(event) {
      const next = event.currentTarget.checked;
      checked = next;
      onchange?.(event);
      oncheckedchange?.(next);
    }
    {
      let children = function($$renderer3, control) {
        $$renderer3.push(`<input${$.attributes(
          {
            ...rest,
            ...control,
            defaultchecked: initial,
            checked: initial,
            type: "checkbox",
            role: "switch",
            class: $.clsx(switchControl({ class: className }))
          },
          void 0,
          void 0,
          void 0,
          4
        )}/>`);
      };
      Field($$renderer2, {
        label,
        help,
        error,
        required,
        id,
        layout: "inline",
        class: fieldClass,
        children,
        $$slots: { default: true }
      });
    }
    $.bind_props($$props, { ref, checked });
  });
}
export {
  Switch as default
};
