CommandPalette[$.FILENAME] = "kits/app/src/composites/CommandPalette.svelte";
import * as $ from "svelte/internal/server";
import { tick } from "svelte";
import { Combobox as Bits } from "bits-ui";
import { Button, Dialog, Field, Kbd, Popover, quietControl } from "@reddb-io/design-system/base";
import { input, combobox } from "@reddb-io/design-system/base/recipes";
import { commandGroups } from "./command-palette.behavior.js";
import { commandPalette } from "./command-palette.variants.js";
function CommandPalette($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        triggerLabel,
        contentLabel,
        label,
        commands = [],
        open = false,
        onopenchange,
        disabled = false,
        class: className,
        contentClass,
        inputClass,
        onselect,
        presentation = "popover",
        placeholder,
        emptyLabel = "No matching commands"
      } = $$props;
      const s = commandPalette();
      const c = combobox();
      let query = "";
      let value = "";
      const groups = $.derived(() => commandGroups(commands, query));
      function choose(id) {
        const command = commands.find((item) => item.id === id);
        if (!command || command.disabled) return;
        if (presentation === "popover") {
          command.onselect?.();
          onselect?.(command);
        }
        open = false;
        onopenchange?.(false);
        value = "";
        query = "";
        if (presentation === "dialog") {
          void tick().then(() => {
            command.onselect?.();
            onselect?.(command);
          });
        }
      }
      function search($$renderer3) {
        $.validate_snippet_args($$renderer3);
        if (open) {
          $$renderer3.push("<!--[0-->");
          {
            let children = function($$renderer4, control) {
              $.validate_snippet_args($$renderer4);
              if (Bits.Root) {
                $$renderer4.push("<!--[-->");
                Bits.Root($$renderer4, {
                  type: "single",
                  items: commands.map((command) => ({ value: command.id, label: command.label })),
                  disabled,
                  inputValue: query,
                  open: true,
                  onValueChange: choose,
                  get value() {
                    return value;
                  },
                  set value($$value) {
                    value = $$value;
                    $$settled = false;
                  },
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    if (Bits.Input) {
                      $$renderer5.push("<!--[-->");
                      Bits.Input($$renderer5, $.spread_props([
                        control,
                        {
                          "aria-controls": `${uid}-commands`,
                          placeholder,
                          class: input({ class: inputClass }),
                          oninput: (event) => query = event.currentTarget.value,
                          onkeydown: (event) => {
                            if (event.key === "Escape") {
                              event.preventDefault();
                              open = false;
                              onopenchange?.(false);
                            }
                          }
                        }
                      ]));
                      $$renderer5.push("<!--]-->");
                    } else {
                      $$renderer5.push("<!--[!-->");
                      $$renderer5.push("<!--]-->");
                    }
                    $$renderer5.push(` `);
                    if (Bits.ContentStatic) {
                      $$renderer5.push("<!--[-->");
                      Bits.ContentStatic($$renderer5, {
                        id: `${uid}-commands`,
                        "aria-label": label,
                        class: s.list(),
                        onEscapeKeydown: (event) => {
                          event.preventDefault();
                          open = false;
                          onopenchange?.(false);
                        },
                        interactOutsideBehavior: "defer-otherwise-ignore",
                        children: $.prevent_snippet_stringification(($$renderer6) => {
                          if (Bits.Viewport) {
                            $$renderer6.push("<!--[-->");
                            Bits.Viewport($$renderer6, {
                              class: "overflow-visible!",
                              children: $.prevent_snippet_stringification(($$renderer7) => {
                                $$renderer7.push(`<!--[-->`);
                                const each_array = $.ensure_array_like(groups());
                                for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
                                  let group = each_array[$$index_2];
                                  if (Bits.Group) {
                                    $$renderer7.push("<!--[-->");
                                    Bits.Group($$renderer7, {
                                      class: s.group(),
                                      children: $.prevent_snippet_stringification(($$renderer8) => {
                                        if (group.label) {
                                          $$renderer8.push("<!--[0-->");
                                          if (Bits.GroupHeading) {
                                            $$renderer8.push("<!--[-->");
                                            Bits.GroupHeading($$renderer8, {
                                              class: s.heading(),
                                              children: $.prevent_snippet_stringification(($$renderer9) => {
                                                $$renderer9.push(`<!---->${$.escape(group.label)}`);
                                              }),
                                              $$slots: { default: true }
                                            });
                                            $$renderer8.push("<!--]-->");
                                          } else {
                                            $$renderer8.push("<!--[!-->");
                                            $$renderer8.push("<!--]-->");
                                          }
                                        } else {
                                          $$renderer8.push("<!--[-1-->");
                                        }
                                        $$renderer8.push(`<!--]--> <!--[-->`);
                                        const each_array_1 = $.ensure_array_like(group.items);
                                        for (let $$index_1 = 0, $$length2 = each_array_1.length; $$index_1 < $$length2; $$index_1++) {
                                          let command = each_array_1[$$index_1];
                                          if (Bits.Item) {
                                            $$renderer8.push("<!--[-->");
                                            Bits.Item($$renderer8, {
                                              value: command.id,
                                              label: command.label,
                                              disabled: command.disabled,
                                              "aria-disabled": command.disabled || void 0,
                                              class: quietControl({ ink: "foreground", class: `group/command ${c.item()}` }),
                                              children: $.prevent_snippet_stringification(($$renderer9) => {
                                                $$renderer9.push(`<span${$.attr_class($.clsx(s.identity()))}>`);
                                                $.push_element($$renderer9, "span", 62, 22);
                                                $$renderer9.push(`<span>`);
                                                $.push_element($$renderer9, "span", 62, 49);
                                                $$renderer9.push(`${$.escape(command.label)}</span>`);
                                                $.pop_element();
                                                $$renderer9.push(` `);
                                                if (command.description) {
                                                  $$renderer9.push(`<!--[0--><span${$.attr_class($.clsx(s.description()))}>`);
                                                  $.push_element($$renderer9, "span", 63, 49);
                                                  $$renderer9.push(`${$.escape(command.description)}</span>`);
                                                  $.pop_element();
                                                } else {
                                                  $$renderer9.push("<!--[-1-->");
                                                }
                                                $$renderer9.push(`<!--]--></span>`);
                                                $.pop_element();
                                                $$renderer9.push(` `);
                                                if (command.shortcut?.length) {
                                                  $$renderer9.push(`<!--[0--><span${$.attr_class($.clsx(s.keys()))} aria-hidden="true">`);
                                                  $.push_element($$renderer9, "span", 64, 52);
                                                  $$renderer9.push(`<!--[-->`);
                                                  const each_array_2 = $.ensure_array_like(command.shortcut);
                                                  for (let index = 0, $$length3 = each_array_2.length; index < $$length3; index++) {
                                                    let key = each_array_2[index];
                                                    Kbd($$renderer9, { keys: [key], size: "sm" });
                                                  }
                                                  $$renderer9.push(`<!--]--></span>`);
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
                    $$renderer5.push(` `);
                    if (!groups().length) {
                      $$renderer5.push(`<!--[0--><p role="status"${$.attr_class($.clsx(c.empty()))}>`);
                      $.push_element($$renderer5, "p", 73, 30);
                      $$renderer5.push(`${$.escape(emptyLabel)}</p>`);
                      $.pop_element();
                    } else {
                      $$renderer5.push("<!--[-1-->");
                    }
                    $$renderer5.push(`<!--]-->`);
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
              class: s.search(),
              children,
              $$slots: { default: true }
            });
          }
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $.prevent_snippet_stringification(search);
        $$renderer3.push(`<div data-command-palette=""${$.attr_class($.clsx(s.root({ class: className })))}>`);
        $.push_element($$renderer3, "div", 79, 0);
        if (presentation === "dialog") {
          $$renderer3.push("<!--[0-->");
          if (triggerLabel) {
            $$renderer3.push("<!--[0-->");
            Button($$renderer3, {
              size: "sm",
              disabled,
              "aria-haspopup": "dialog",
              "aria-expanded": open,
              onclick: () => {
                open = true;
                onopenchange?.(true);
              },
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(triggerLabel)}`);
              }),
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          Dialog($$renderer3, {
            title: contentLabel,
            onopenchange,
            initialFocus: "body",
            class: s.content({ class: contentClass }),
            get open() {
              return open;
            },
            set open($$value) {
              open = $$value;
              $$settled = false;
            },
            children: $.prevent_snippet_stringification(($$renderer4) => {
              search($$renderer4);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
        } else {
          $$renderer3.push("<!--[-1-->");
          Popover($$renderer3, {
            triggerLabel: triggerLabel ?? contentLabel,
            contentLabel,
            disabled,
            onopenchange,
            class: s.content({ class: contentClass }),
            get open() {
              return open;
            },
            set open($$value) {
              open = $$value;
              $$settled = false;
            },
            children: $.prevent_snippet_stringification(($$renderer4) => {
              search($$renderer4);
            }),
            $$slots: { default: true }
          });
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { open });
    },
    CommandPalette
  );
}
CommandPalette.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CommandPalette_default = CommandPalette;
export {
  CommandPalette_default as default
};
