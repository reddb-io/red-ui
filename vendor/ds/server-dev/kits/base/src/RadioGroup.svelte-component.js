RadioGroup[$.FILENAME] = "kits/base/src/RadioGroup.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import Fieldset from "./Fieldset.svelte-component.js";
import Label from "./Label.svelte-component.js";
import { radioGroup } from "./radio-group.variants.js";
function RadioGroup($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generatedId = $.props_id($$renderer2);
      let {
        legend,
        name,
        options,
        variant = "list",
        optionMedia,
        value = void 0,
        defaultValue,
        ref = void 0,
        onvaluechange,
        required = false,
        help,
        error,
        id,
        class: className,
        optionClass,
        controlClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const initial = untrack(() => value ?? defaultValue);
      let local = initial;
      const selected = $.derived(() => value ?? local);
      let element = void 0;
      const styles = $.derived(() => radioGroup({ variant }));
      const idPrefix = $.derived(() => id ?? `${generatedId}-option`);
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attr_class($.clsx(styles().list()))} data-radio-list=""${$.attr("data-variant", variant)}>`);
            $.push_element($$renderer4, "div", 84, 4);
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(options);
            for (let index = 0, $$length = each_array.length; index < $$length; index++) {
              let option = each_array[index];
              const optionId = `${idPrefix()}-${index}`;
              Label($$renderer4, {
                class: styles().option({ class: optionClass }),
                for: optionId,
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<span${$.attr_class($.clsx(styles().choice()))} data-choice-control="">`);
                  $.push_element($$renderer5, "span", 88, 10);
                  $$renderer5.push(`<input${$.attributes(
                    {
                      ...control,
                      "aria-labelledby": `${optionId}-label`,
                      "aria-describedby": [
                        control["aria-describedby"],
                        option.description ? `${optionId}-description` : void 0
                      ].filter(Boolean).join(" ") || void 0,
                      id: optionId,
                      type: "radio",
                      name,
                      value: option.value,
                      defaultchecked: initial === option.value,
                      checked: selected() === option.value,
                      form: rest.form,
                      required,
                      disabled: option.disabled,
                      class: $.clsx(styles().control({ class: controlClass }))
                    },
                    void 0,
                    void 0,
                    void 0,
                    4
                  )}/>`);
                  $.push_element($$renderer5, "input", 89, 12);
                  $.pop_element();
                  $$renderer5.push(` <span${$.attr_class($.clsx(styles().box()))} aria-hidden="true" data-choice-box="">`);
                  $.push_element($$renderer5, "span", 105, 12);
                  $$renderer5.push(`</span>`);
                  $.pop_element();
                  $$renderer5.push(` <span${$.attr_class($.clsx(styles().dot()))} aria-hidden="true" data-choice-mark="">`);
                  $.push_element($$renderer5, "span", 106, 12);
                  $$renderer5.push(`</span>`);
                  $.pop_element();
                  $$renderer5.push(`</span>`);
                  $.pop_element();
                  $$renderer5.push(` <span${$.attr_class($.clsx(styles().content()))}>`);
                  $.push_element($$renderer5, "span", 108, 10);
                  optionMedia?.($$renderer5, option);
                  $$renderer5.push(`<!----> <span${$.attr("id", `${optionId}-label`)}${$.attr_class($.clsx(styles().label()))}>`);
                  $.push_element($$renderer5, "span", 110, 12);
                  $$renderer5.push(`${$.escape(option.label)}</span>`);
                  $.pop_element();
                  $$renderer5.push(` `);
                  if (option.description) {
                    $$renderer5.push(`<!--[0--><span${$.attr("id", `${optionId}-description`)}${$.attr_class($.clsx(styles().description()))}>`);
                    $.push_element($$renderer5, "span", 111, 36);
                    $$renderer5.push(`${$.escape(option.description)}</span>`);
                    $.pop_element();
                  } else {
                    $$renderer5.push("<!--[-1-->");
                  }
                  $$renderer5.push(`<!--]--></span>`);
                  $.pop_element();
                }),
                $$slots: { default: true }
              });
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(children);
          Fieldset($$renderer3, $.spread_props([
            rest,
            {
              legend,
              help,
              error,
              class: styles().root({ class: className }),
              get ref() {
                return element;
              },
              set ref($$value) {
                element = $$value;
                $$settled = false;
              },
              children,
              $$slots: { default: true }
            }
          ]));
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value, ref });
    },
    RadioGroup
  );
}
RadioGroup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var RadioGroup_default = RadioGroup;
export {
  RadioGroup_default as default
};
