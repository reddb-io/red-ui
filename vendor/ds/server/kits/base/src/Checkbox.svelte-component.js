import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import { checkbox } from "./checkbox.variants.js";
function Checkbox($$renderer, $$props) {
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
    const styles = checkbox();
    let element = void 0;
    function handleChange(event) {
      const next = event.currentTarget.checked;
      checked = next;
      onchange?.(event);
      oncheckedchange?.(next);
    }
    {
      let children = function($$renderer3, control) {
        $$renderer3.push(`<span${$.attr_class($.clsx(styles.root()))} data-choice-control=""><input${$.attributes(
          {
            ...rest,
            ...control,
            defaultchecked: initial,
            checked: initial,
            type: "checkbox",
            class: $.clsx(styles.control({ class: className }))
          },
          void 0,
          void 0,
          void 0,
          4
        )}/> <span${$.attr_class($.clsx(styles.box()))} aria-hidden="true" data-choice-box=""></span> <span${$.attr_class($.clsx(styles.mark()))} aria-hidden="true" data-choice-mark=""></span></span>`);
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
  Checkbox as default
};
