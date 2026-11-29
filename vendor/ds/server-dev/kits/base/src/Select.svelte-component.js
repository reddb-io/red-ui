Select[$.FILENAME] = "kits/base/src/Select.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { getFieldContext } from "./a11y.js";
import { select } from "./select.variants.js";
function Select($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        ref = void 0,
        value = void 0,
        defaultValue,
        onvaluechange,
        onchange,
        children,
        options = [],
        controlSize = "md",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const initial = untrack(() => value ?? defaultValue);
      let local = initial;
      let element = void 0;
      const insideField = getFieldContext() !== void 0;
      $$renderer2.select(
        {
          ...rest,
          this: element,
          value: /* @__PURE__ */ (() => value ?? local)(),
          onchange: (event) => {
            const next = event.currentTarget.value;
            onchange?.(event);
            onvaluechange?.(next);
          },
          class: select({ size: controlSize, class: className })
        },
        ($$renderer3) => {
          $$renderer3.push(`<!--[-->`);
          const each_array = $.ensure_array_like(options);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let option = each_array[$$index];
            $$renderer3.option({ value: option.value, disabled: option.disabled }, ($$renderer4) => {
              $.push_element($$renderer4, "option", 92, 4);
              $$renderer4.push(`${$.escape(option.label)}`);
              $.pop_element();
            });
          }
          $$renderer3.push(`<!--]-->`);
          children?.($$renderer3);
          $$renderer3.push(`<!---->`);
        },
        void 0,
        void 0,
        void 0,
        void 0,
        true
      );
      $.bind_props($$props, { ref, value });
    },
    Select
  );
}
Select.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Select_default = Select;
export {
  Select_default as default
};
