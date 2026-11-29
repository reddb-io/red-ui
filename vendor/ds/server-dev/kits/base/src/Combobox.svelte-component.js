Combobox[$.FILENAME] = "kits/base/src/Combobox.svelte";
import * as $ from "svelte/internal/server";
import { portalAppearance } from "./portal-appearance.runes.js";
import { Combobox as Bits } from "bits-ui";
import Field from "./Field.svelte-component.js";
import { input } from "./input.variants.js";
import { combobox } from "./combobox.variants.js";
import { popover } from "./popover.variants.js";
function Combobox($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        options,
        name,
        value = "",
        inputValue = options.find((option) => option.value === value)?.label ?? "",
        help,
        error,
        required = false,
        disabled = false,
        placeholder,
        open = false,
        controlSize = "md",
        class: className,
        inputClass,
        contentClass,
        itemClass,
        onvaluechange,
        oninputvaluechange,
        onopenchange
      } = $$props;
      const styles = $.derived(() => combobox({ size: controlSize }));
      const normalizedInput = $.derived(() => inputValue.trim().toLocaleLowerCase());
      const filteredOptions = $.derived(() => normalizedInput() === "" ? options : options.filter((option) => option.label.toLocaleLowerCase().includes(normalizedInput())));
      function handleInput(event) {
        inputValue = event.currentTarget.value;
        oninputvaluechange?.(inputValue);
      }
      function handleValueChange(nextValue) {
        value = nextValue;
        inputValue = options.find((option) => option.value === nextValue)?.label ?? "";
        onvaluechange?.(nextValue);
        oninputvaluechange?.(inputValue);
      }
      const portal = portalAppearance(() => open);
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            if (Bits.Root) {
              $$renderer4.push("<!--[-->");
              Bits.Root($$renderer4, {
                type: "single",
                items: [...options],
                name,
                required,
                disabled,
                inputValue,
                onValueChange: handleValueChange,
                onOpenChange: onopenchange,
                get value() {
                  return value;
                },
                set value($$value) {
                  value = $$value;
                  $$settled = false;
                },
                get open() {
                  return open;
                },
                set open($$value) {
                  open = $$value;
                  $$settled = false;
                },
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<div${$.attr_class($.clsx(styles().control()))} data-combobox="">`);
                  $.push_element($$renderer5, "div", 82, 6);
                  if (Bits.Input) {
                    $$renderer5.push("<!--[-->");
                    Bits.Input($$renderer5, $.spread_props([
                      portal.anchor,
                      control,
                      {
                        placeholder,
                        oninput: handleInput,
                        class: input({
                          size: controlSize,
                          class: styles().input({ class: inputClass })
                        })
                      }
                    ]));
                    $$renderer5.push("<!--]-->");
                  } else {
                    $$renderer5.push("<!--[!-->");
                    $$renderer5.push("<!--]-->");
                  }
                  $$renderer5.push(`</div>`);
                  $.pop_element();
                  $$renderer5.push(` `);
                  if (Bits.Portal) {
                    $$renderer5.push("<!--[-->");
                    Bits.Portal($$renderer5, {
                      to: portal.container,
                      children: $.prevent_snippet_stringification(($$renderer6) => {
                        if (Bits.Content) {
                          $$renderer6.push("<!--[-->");
                          Bits.Content($$renderer6, $.spread_props([
                            { sideOffset: 8, collisionPadding: 8, avoidCollisions: true },
                            portal.attributes,
                            {
                              "data-combobox-surface": true,
                              "data-avoid-collisions": "true",
                              class: popover({ class: styles().content({ class: contentClass }) }),
                              children: $.prevent_snippet_stringification(($$renderer7) => {
                                if (Bits.Viewport) {
                                  $$renderer7.push("<!--[-->");
                                  Bits.Viewport($$renderer7, {
                                    children: $.prevent_snippet_stringification(($$renderer8) => {
                                      const each_array = $.ensure_array_like(filteredOptions());
                                      if (each_array.length !== 0) {
                                        $$renderer8.push("<!--[-->");
                                        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                                          let option = each_array[$$index];
                                          if (Bits.Item) {
                                            $$renderer8.push("<!--[-->");
                                            Bits.Item($$renderer8, {
                                              value: option.value,
                                              label: option.label,
                                              disabled: option.disabled,
                                              class: styles().item({ class: itemClass }),
                                              children: $.prevent_snippet_stringification(($$renderer9) => {
                                                $$renderer9.push(`<span class="min-w-0 break-words">`);
                                                $.push_element($$renderer9, "span", 110, 16);
                                                $$renderer9.push(`${$.escape(option.label)}</span>`);
                                                $.pop_element();
                                                $$renderer9.push(` `);
                                                if (option.value === value) {
                                                  $$renderer9.push(`<!--[0--><span${$.attr_class($.clsx(styles().indicator()))} aria-hidden="true">`);
                                                  $.push_element($$renderer9, "span", 112, 18);
                                                  $$renderer9.push(`\u2713</span>`);
                                                  $.pop_element();
                                                  $$renderer9.push(` <span class="sr-only">`);
                                                  $.push_element($$renderer9, "span", 113, 18);
                                                  $$renderer9.push(`Selected</span>`);
                                                  $.pop_element();
                                                } else {
                                                  $$renderer9.push("<!--[-1-->");
                                                }
                                                $$renderer9.push(`<!--]-->`);
                                              }),
                                              $$slots: { default: true }
                                            });
                                            $$renderer8.push("<!--]-->");
                                          } else {
                                            $$renderer8.push("<!--[!-->");
                                            $$renderer8.push("<!--]-->");
                                          }
                                        }
                                      } else {
                                        $$renderer8.push(`<!--[!--><span${$.attr_class($.clsx(styles().empty()))} data-combobox-empty="">`);
                                        $.push_element($$renderer8, "span", 117, 14);
                                        $$renderer8.push(`No matching options</span>`);
                                        $.pop_element();
                                      }
                                      $$renderer8.push(`<!--]-->`);
                                    }),
                                    $$slots: { default: true }
                                  });
                                  $$renderer7.push("<!--]-->");
                                } else {
                                  $$renderer7.push("<!--[!-->");
                                  $$renderer7.push("<!--]-->");
                                }
                              }),
                              $$slots: { default: true }
                            }
                          ]));
                          $$renderer6.push("<!--]-->");
                        } else {
                          $$renderer6.push("<!--[!-->");
                          $$renderer6.push("<!--]-->");
                        }
                      }),
                      $$slots: { default: true }
                    });
                    $$renderer5.push("<!--]-->");
                  } else {
                    $$renderer5.push("<!--[!-->");
                    $$renderer5.push("<!--]-->");
                  }
                }),
                $$slots: { default: true }
              });
              $$renderer4.push("<!--]-->");
            } else {
              $$renderer4.push("<!--[!-->");
              $$renderer4.push("<!--]-->");
            }
          };
          $.prevent_snippet_stringification(children);
          Field($$renderer3, {
            label,
            help,
            error,
            required,
            class: styles().root({ class: className }),
            children,
            $$slots: { default: true }
          });
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value, inputValue, open });
    },
    Combobox
  );
}
Combobox.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Combobox_default = Combobox;
export {
  Combobox_default as default
};
