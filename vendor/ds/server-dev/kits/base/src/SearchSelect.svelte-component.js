SearchSelect[$.FILENAME] = "kits/base/src/SearchSelect.svelte";
import * as $ from "svelte/internal/server";
import { portalAppearance } from "./portal-appearance.runes.js";
import { tick } from "svelte";
import { focusMovedOutside } from "./core/focus-scope.js";
import { Combobox as Bits, Popover } from "bits-ui";
import Field from "./Field.svelte-component.js";
import Button from "./Button.svelte-component.js";
import { input } from "./input.variants.js";
import { popover } from "./popover.variants.js";
import { searchSelect, searchSelectOptions } from "./search-select.variants.js";
function SearchSelect($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        label,
        options,
        multiple = false,
        value = multiple ? [] : "",
        name,
        help,
        error,
        required = false,
        disabled = false,
        placeholder = "Choose an option",
        searchPlaceholder = "Search options",
        emptyText = "No matching options",
        requiredMessage = "Choose at least one option.",
        clearable = true,
        open = false,
        controlSize = "md",
        class: className,
        triggerClass,
        contentClass,
        onvaluechange,
        onopenchange
      } = $$props;
      const styles = searchSelect();
      const listId = `${uid}-listbox`;
      let query = "";
      let tabExit = false;
      let invalid = false;
      let nativeSelect = void 0;
      let anchor = void 0;
      const selected = $.derived(() => Array.isArray(value) ? value : value ? [value] : []);
      const selectedLabels = $.derived(() => selected().map((id) => options.find((option) => option.value === id)?.label ?? id));
      const summary = $.derived(() => selectedLabels().length > 1 ? `${selectedLabels().length} selected` : selectedLabels()[0] ?? placeholder);
      const filtered = $.derived(() => searchSelectOptions(options, query));
      const fieldError = $.derived(() => error ?? (invalid && !selected().length ? requiredMessage : void 0));
      function nativeChange(event) {
        const select = event.currentTarget;
        change(multiple ? [...select.selectedOptions].map((option) => option.value) : select.value);
      }
      function nativeInvalid(event) {
        event.preventDefault();
        invalid = true;
        const select = event.currentTarget;
        const firstInvalid = select.form ? [...select.form.elements].find((element) => "willValidate" in element && element.willValidate && !element.validity.valid) : select;
        if (firstInvalid === select) select.parentElement?.querySelector("[data-search-select-trigger]")?.focus();
      }
      function change(next) {
        value = next;
        invalid = false;
        if (multiple) onvaluechange?.(Array.isArray(next) ? next : []);
        else onvaluechange?.(typeof next === "string" ? next : "");
      }
      function changeOpen(next) {
        open = next;
        query = "";
        onopenchange?.(next);
      }
      async function choose(next) {
        const changed = Array.isArray(next) ? next.find((id) => !selected().includes(id)) ?? selected().find((id) => !next.includes(id)) : next;
        change(next);
        if (!multiple) {
          changeOpen(false);
          return;
        }
        query = options.find((option) => option.value === changed)?.label ?? "";
        await tick();
        query = "";
      }
      function searchKeydown(event) {
        if (event.key !== "Tab") return;
        event.stopPropagation();
        tabExit = !event.shiftKey;
        if (event.shiftKey) event.preventDefault();
        else nativeSelect?.parentElement?.querySelector("[data-search-select-trigger]")?.focus();
        if (open) changeOpen(false);
      }
      function remove(id, event) {
        const current = event.currentTarget;
        current.closest("[data-search-select]")?.querySelector("[data-search-select-trigger]")?.focus();
        change(multiple ? selected().filter((candidate) => candidate !== id) : "");
      }
      function clear(event) {
        event.currentTarget.closest("[data-search-select]")?.querySelector("[data-search-select-trigger]")?.focus();
        change(multiple ? [] : "");
      }
      const portal = portalAppearance(() => open);
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            $.prevent_snippet_stringification(choices);
            function choices($$renderer5) {
              $.validate_snippet_args($$renderer5);
              {
                let child = function($$renderer6, { props }) {
                  $.validate_snippet_args($$renderer6);
                  $$renderer6.push(`<input${$.attributes(
                    {
                      ...props,
                      "aria-expanded": filtered().length > 0,
                      "aria-controls": filtered().length ? listId : void 0,
                      "aria-activedescendant": filtered().length && typeof props["aria-activedescendant"] === "string" ? props["aria-activedescendant"] : void 0
                    },
                    void 0,
                    void 0,
                    void 0,
                    4
                  )}/>`);
                  $.push_element($$renderer6, "input", 186, 10);
                  $.pop_element();
                };
                $.prevent_snippet_stringification(child);
                if (Bits.Input) {
                  $$renderer5.push("<!--[-->");
                  Bits.Input($$renderer5, {
                    "aria-label": `Search ${label}`,
                    "aria-controls": listId,
                    placeholder: searchPlaceholder,
                    class: input({ size: controlSize, class: styles.search() }),
                    onkeydown: searchKeydown,
                    oninput: (event) => query = event.currentTarget.value,
                    child,
                    $$slots: { child: true }
                  });
                  $$renderer5.push("<!--]-->");
                } else {
                  $$renderer5.push("<!--[!-->");
                  $$renderer5.push("<!--]-->");
                }
              }
              $$renderer5.push(` `);
              if (filtered().length) {
                $$renderer5.push("<!--[0-->");
                if (Bits.ContentStatic) {
                  $$renderer5.push("<!--[-->");
                  Bits.ContentStatic($$renderer5, {
                    id: listId,
                    "aria-label": label,
                    class: styles.list(),
                    onEscapeKeydown: (event) => {
                      event.preventDefault();
                      changeOpen(false);
                    },
                    children: $.prevent_snippet_stringification(($$renderer6) => {
                      if (Bits.Viewport) {
                        $$renderer6.push("<!--[-->");
                        Bits.Viewport($$renderer6, {
                          children: $.prevent_snippet_stringification(($$renderer7) => {
                            $$renderer7.push(`<!--[-->`);
                            const each_array = $.ensure_array_like(filtered());
                            for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
                              let option = each_array[$$index_2];
                              if (Bits.Item) {
                                $$renderer7.push("<!--[-->");
                                Bits.Item($$renderer7, {
                                  value: option.value,
                                  label: option.label,
                                  disabled: option.disabled,
                                  "aria-disabled": option.disabled || void 0,
                                  class: styles.item(),
                                  children: $.prevent_snippet_stringification(($$renderer8) => {
                                    $$renderer8.push(`<span${$.attr_class($.clsx(styles.option()))}>`);
                                    $.push_element($$renderer8, "span", 194, 14);
                                    $$renderer8.push(`${$.escape(option.label)}`);
                                    if (option.description) {
                                      $$renderer8.push(`<!--[0--><span${$.attr_class($.clsx(styles.description()))}>`);
                                      $.push_element($$renderer8, "span", 194, 82);
                                      $$renderer8.push(`${$.escape(option.description)}</span>`);
                                      $.pop_element();
                                    } else {
                                      $$renderer8.push("<!--[-1-->");
                                    }
                                    $$renderer8.push(`<!--]--></span>`);
                                    $.pop_element();
                                    $$renderer8.push(` `);
                                    if (selected().includes(option.value)) {
                                      $$renderer8.push(`<!--[0--><span aria-hidden="true">`);
                                      $.push_element($$renderer8, "span", 195, 51);
                                      $$renderer8.push(`\u2713</span>`);
                                      $.pop_element();
                                      $$renderer8.push(`<span class="sr-only">`);
                                      $.push_element($$renderer8, "span", 195, 84);
                                      $$renderer8.push(`Selected</span>`);
                                      $.pop_element();
                                    } else {
                                      $$renderer8.push("<!--[-1-->");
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
                            }
                            $$renderer7.push(`<!--]-->`);
                          }),
                          $$slots: { default: true }
                        });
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
              } else {
                $$renderer5.push(`<!--[-1--><span${$.attr_class($.clsx(styles.empty()))} role="status">`);
                $.push_element($$renderer5, "span", 200, 13);
                $$renderer5.push(`${$.escape(emptyText)}</span>`);
                $.pop_element();
              }
              $$renderer5.push(`<!--]-->`);
            }
            $.prevent_snippet_stringification(nativeOptions);
            function nativeOptions($$renderer5) {
              $.validate_snippet_args($$renderer5);
              $$renderer5.push(`<!--[-->`);
              const each_array_1 = $.ensure_array_like(options);
              for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
                let option = each_array_1[$$index];
                $$renderer5.option({ value: option.value, disabled: option.disabled }, ($$renderer6) => {
                  $.push_element($$renderer6, "option", 133, 72);
                  $$renderer6.push(`${$.escape(option.label)}`);
                  $.pop_element();
                });
              }
              $$renderer5.push(`<!--]-->`);
            }
            $$renderer4.push(`<div class="grid gap-[var(--reddb-spatial-gap-sm)]" data-search-select=""${$.attr("data-multiple", multiple)}>`);
            $.push_element($$renderer4, "div", 123, 4);
            if (multiple) {
              $$renderer4.push("<!--[0-->");
              $$renderer4.select(
                {
                  this: nativeSelect,
                  value,
                  multiple: true,
                  name,
                  disabled,
                  required,
                  tabindex: "-1",
                  "aria-hidden": "true",
                  class: "sr-only",
                  onchange: nativeChange,
                  oninvalid: nativeInvalid
                },
                ($$renderer5) => {
                  nativeOptions($$renderer5);
                  $$renderer5.push(`<!---->`);
                },
                void 0,
                void 0,
                void 0,
                void 0,
                true
              );
            } else {
              $$renderer4.push("<!--[-1-->");
              $$renderer4.select(
                {
                  this: nativeSelect,
                  value,
                  name,
                  disabled,
                  required,
                  tabindex: "-1",
                  "aria-hidden": "true",
                  class: "sr-only",
                  onchange: nativeChange,
                  oninvalid: nativeInvalid
                },
                ($$renderer5) => {
                  $$renderer5.option({ value: "" }, ($$renderer6) => {
                    $.push_element($$renderer6, "option", 130, 10);
                    $$renderer6.push(`${$.escape(placeholder)}`);
                    $.pop_element();
                  });
                  nativeOptions($$renderer5);
                  $$renderer5.push(`<!---->`);
                },
                void 0,
                void 0,
                void 0,
                void 0,
                true
              );
            }
            $$renderer4.push(`<!--]--> <div${$.attributes({ ...portal.anchor, class: $.clsx(styles.row()) })}>`);
            $.push_element($$renderer4, "div", 134, 6);
            if (Popover.Root) {
              $$renderer4.push("<!--[-->");
              Popover.Root($$renderer4, {
                onOpenChange: changeOpen,
                get open() {
                  return open;
                },
                set open($$value) {
                  open = $$value;
                  $$settled = false;
                },
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  {
                    let child = function($$renderer6, { props }) {
                      $.validate_snippet_args($$renderer6);
                      Button($$renderer6, $.spread_props([
                        props,
                        {
                          id: control.id,
                          disabled,
                          size: controlSize,
                          "aria-label": `${summary()}, ${label}${required ? ", required" : ""}`,
                          "aria-describedby": control["aria-describedby"],
                          "aria-invalid": control["aria-invalid"],
                          "aria-errormessage": control["aria-errormessage"],
                          class: input({
                            size: controlSize,
                            class: styles.trigger({ class: triggerClass })
                          }),
                          onkeydown: (event) => {
                            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                              event.preventDefault();
                              changeOpen(true);
                            }
                          },
                          "data-search-select-trigger": true,
                          children: $.prevent_snippet_stringification(($$renderer7) => {
                            $$renderer7.push(`<span${$.attr_class($.clsx(styles.summary({ class: !selected().length ? styles.placeholder() : void 0 })))}>`);
                            $.push_element($$renderer7, "span", 144, 16);
                            $$renderer7.push(`${$.escape(summary())}</span>`);
                            $.pop_element();
                            $$renderer7.push(` <span aria-hidden="true">`);
                            $.push_element($$renderer7, "span", 145, 16);
                            $$renderer7.push(`\u2304</span>`);
                            $.pop_element();
                          }),
                          $$slots: { default: true }
                        }
                      ]));
                    };
                    $.prevent_snippet_stringification(child);
                    if (Popover.Trigger) {
                      $$renderer5.push("<!--[-->");
                      Popover.Trigger($$renderer5, { child, $$slots: { child: true } });
                      $$renderer5.push("<!--]-->");
                    } else {
                      $$renderer5.push("<!--[!-->");
                      $$renderer5.push("<!--]-->");
                    }
                  }
                  $$renderer5.push(` `);
                  if (Popover.Portal) {
                    $$renderer5.push("<!--[-->");
                    Popover.Portal($$renderer5, {
                      to: portal.container,
                      children: $.prevent_snippet_stringification(($$renderer6) => {
                        if (Popover.Content) {
                          $$renderer6.push("<!--[-->");
                          Popover.Content($$renderer6, $.spread_props([
                            portal.attributes,
                            {
                              "aria-label": label,
                              sideOffset: 8,
                              collisionPadding: 8,
                              align: "start",
                              trapFocus: false,
                              customAnchor: anchor,
                              onCloseAutoFocus: (event) => {
                                if (tabExit || focusMovedOutside(anchor, "[data-search-select-surface]")) event.preventDefault();
                                tabExit = false;
                              },
                              class: popover({ class: styles.content({ class: contentClass }) }),
                              "data-search-select-surface": true,
                              children: $.prevent_snippet_stringification(($$renderer7) => {
                                if (multiple) {
                                  $$renderer7.push("<!--[0-->");
                                  if (Bits.Root) {
                                    $$renderer7.push("<!--[-->");
                                    Bits.Root($$renderer7, {
                                      type: "multiple",
                                      value: selected(),
                                      onValueChange: choose,
                                      inputValue: query,
                                      items: [...options],
                                      open: true,
                                      onOpenChange: (next) => {
                                        if (!next && open) changeOpen(false);
                                      },
                                      children: $.prevent_snippet_stringification(($$renderer8) => {
                                        choices($$renderer8);
                                      }),
                                      $$slots: { default: true }
                                    });
                                    $$renderer7.push("<!--]-->");
                                  } else {
                                    $$renderer7.push("<!--[!-->");
                                    $$renderer7.push("<!--]-->");
                                  }
                                } else {
                                  $$renderer7.push("<!--[-1-->");
                                  if (Bits.Root) {
                                    $$renderer7.push("<!--[-->");
                                    Bits.Root($$renderer7, {
                                      type: "single",
                                      value: typeof value === "string" ? value : "",
                                      onValueChange: choose,
                                      inputValue: query,
                                      items: [...options],
                                      allowDeselect: false,
                                      open: true,
                                      onOpenChange: (next) => {
                                        if (!next && open) changeOpen(false);
                                      },
                                      children: $.prevent_snippet_stringification(($$renderer8) => {
                                        choices($$renderer8);
                                      }),
                                      $$slots: { default: true }
                                    });
                                    $$renderer7.push("<!--]-->");
                                  } else {
                                    $$renderer7.push("<!--[!-->");
                                    $$renderer7.push("<!--]-->");
                                  }
                                }
                                $$renderer7.push(`<!--]-->`);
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
            $$renderer4.push(` `);
            if (clearable && selected().length) {
              $$renderer4.push("<!--[0-->");
              Button($$renderer4, {
                variant: "ghost",
                size: controlSize,
                disabled,
                class: styles.clear(),
                "aria-label": `Clear ${label}`,
                title: `Clear ${label}`,
                onclick: clear,
                "data-search-select-clear": true,
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<span aria-hidden="true">`);
                  $.push_element($$renderer5, "span", 166, 183);
                  $$renderer5.push(`\xD7</span>`);
                  $.pop_element();
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer4.push(` `);
            if (multiple && selected().length) {
              $$renderer4.push(`<!--[0--><ul${$.attr_class($.clsx(styles.chips()))}${$.attr("aria-label", `Selected ${label}`)}>`);
              $.push_element($$renderer4, "ul", 170, 8);
              $$renderer4.push(`<!--[-->`);
              const each_array_2 = $.ensure_array_like(selected());
              for (let index = 0, $$length = each_array_2.length; index < $$length; index++) {
                let id = each_array_2[index];
                $$renderer4.push(`<li class="min-w-0 max-w-full">`);
                $.push_element($$renderer4, "li", 172, 12);
                Button($$renderer4, {
                  variant: "secondary",
                  size: "sm",
                  class: styles.chip(),
                  disabled,
                  "aria-label": `${selectedLabels()[index]}, remove from ${label}`,
                  onclick: (event) => remove(id, event),
                  "data-search-select-chip": true,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<span class="min-w-0 truncate">`);
                    $.push_element($$renderer5, "span", 174, 16);
                    $$renderer5.push(`${$.escape(selectedLabels()[index])}</span>`);
                    $.pop_element();
                    $$renderer5.push(`<span aria-hidden="true">`);
                    $.push_element($$renderer5, "span", 174, 77);
                    $$renderer5.push(`\xD7</span>`);
                    $.pop_element();
                  }),
                  $$slots: { default: true }
                });
                $$renderer4.push(`<!----></li>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--></ul>`);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <span class="sr-only" role="status">`);
            $.push_element($$renderer4, "span", 180, 6);
            $$renderer4.push(`${$.escape(selectedLabels().length ? selectedLabels().join(", ") : "No options selected")}</span>`);
            $.pop_element();
            $$renderer4.push(`</div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(children);
          Field($$renderer3, {
            label,
            help,
            error: fieldError(),
            required,
            class: styles.root({ class: className }),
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
      $.bind_props($$props, { value, open });
    },
    SearchSelect
  );
}
SearchSelect.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SearchSelect_default = SearchSelect;
export {
  SearchSelect_default as default
};
