Switch[$.FILENAME] = "kits/base/src/Switch.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import { switchControl } from "./switch.variants.js";
function Switch($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          $.validate_snippet_args($$renderer3);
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
          $.push_element($$renderer3, "input", 79, 4);
          $.pop_element();
        };
        $.prevent_snippet_stringification(children);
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
    },
    Switch
  );
}
Switch.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Switch_default = Switch;
export {
  Switch_default as default
};
