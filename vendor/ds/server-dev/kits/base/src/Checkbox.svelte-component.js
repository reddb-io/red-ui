Checkbox[$.FILENAME] = "kits/base/src/Checkbox.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import { checkbox } from "./checkbox.variants.js";
function Checkbox($$renderer, $$props) {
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
          $.validate_snippet_args($$renderer3);
          $$renderer3.push(`<span${$.attr_class($.clsx(styles.root()))} data-choice-control="">`);
          $.push_element($$renderer3, "span", 84, 4);
          $$renderer3.push(`<input${$.attributes(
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
          )}/>`);
          $.push_element($$renderer3, "input", 85, 6);
          $.pop_element();
          $$renderer3.push(` <span${$.attr_class($.clsx(styles.box()))} aria-hidden="true" data-choice-box="">`);
          $.push_element($$renderer3, "span", 95, 6);
          $$renderer3.push(`</span>`);
          $.pop_element();
          $$renderer3.push(` <span${$.attr_class($.clsx(styles.mark()))} aria-hidden="true" data-choice-mark="">`);
          $.push_element($$renderer3, "span", 96, 6);
          $$renderer3.push(`</span>`);
          $.pop_element();
          $$renderer3.push(`</span>`);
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
    Checkbox
  );
}
Checkbox.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Checkbox_default = Checkbox;
export {
  Checkbox_default as default
};
