import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { portalAppearance } from "./portal-appearance.runes.js";
import { tick } from "svelte";
import { focusMovedOutside } from "./core/focus-scope.js";
import { Combobox as Bits, Popover } from "bits-ui";
import Field from "./Field.svelte-component.js";
import Button from "./Button.svelte-component.js";
import { input } from "./input.variants.js";
import { popover } from "./popover.variants.js";
import { searchSelect, searchSelectOptions } from "./search-select.variants.js";
var root = $.from_html(`<input/>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<span aria-hidden="true">\u2713</span><span class="sr-only">Selected</span>`, 1);
var root_3 = $.from_html(`<span> <!></span> <!>`, 1);
var root_4 = $.from_html(`<span role="status"> </span>`);
var root_5 = $.from_html(`<!> <!>`, 1);
var root_6 = $.from_html(`<option> </option>`);
var root_7 = $.from_html(`<select multiple="" tabindex="-1" aria-hidden="true" class="sr-only"><!></select>`);
var select_content = $.from_html(`<option> </option><!>`, 1);
var root_8 = $.from_html(`<select tabindex="-1" aria-hidden="true" class="sr-only"><!></select>`);
var root_9 = $.from_html(`<span> </span> <span aria-hidden="true">\u2304</span>`, 1);
var root_10 = $.from_html(`<span aria-hidden="true">\xD7</span>`);
var root_11 = $.from_html(`<span class="min-w-0 truncate"> </span><span aria-hidden="true">\xD7</span>`, 1);
var root_12 = $.from_html(`<li class="min-w-0 max-w-full"><!></li>`);
var root_13 = $.from_html(`<ul></ul>`);
var root_14 = $.from_html(`<div class="grid gap-[var(--reddb-spatial-gap-sm)]" data-search-select=""><!> <div><!> <!></div> <!> <span class="sr-only" role="status"> </span></div>`);
function SearchSelect($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let multiple = $.prop($$props, "multiple", 3, false), value = $.prop($$props, "value", 31, () => $.proxy(multiple() ? [] : "")), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false), placeholder = $.prop($$props, "placeholder", 3, "Choose an option"), searchPlaceholder = $.prop($$props, "searchPlaceholder", 3, "Search options"), emptyText = $.prop($$props, "emptyText", 3, "No matching options"), requiredMessage = $.prop($$props, "requiredMessage", 3, "Choose at least one option."), clearable = $.prop($$props, "clearable", 3, true), open = $.prop($$props, "open", 15, false), controlSize = $.prop($$props, "controlSize", 3, "md");
  const styles = searchSelect();
  const listId = `${uid}-listbox`;
  let query = $.state("");
  let tabExit = false;
  let invalid = $.state(false);
  let nativeSelect = $.state(void 0);
  let anchor = $.state(void 0);
  const selected = $.derived(() => Array.isArray(value()) ? value() : value() ? [value()] : []);
  const selectedLabels = $.derived(() => $.get(selected).map((id) => $$props.options.find((option) => option.value === id)?.label ?? id));
  const summary = $.derived(() => $.get(selectedLabels).length > 1 ? `${$.get(selectedLabels).length} selected` : $.get(selectedLabels)[0] ?? placeholder());
  const filtered = $.derived(() => searchSelectOptions($$props.options, $.get(query)));
  const fieldError = $.derived(() => $$props.error ?? ($.get(invalid) && !$.get(selected).length ? requiredMessage() : void 0));
  $.user_effect(() => {
    if (!open()) $.set(query, "");
  });
  $.user_effect(() => {
    if (disabled() && open()) changeOpen(false);
  });
  $.user_effect(() => {
    const form = $.get(nativeSelect)?.form;
    const reset = () => $.set(invalid, false);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  });
  function nativeChange(event) {
    const select = event.currentTarget;
    change(multiple() ? [...select.selectedOptions].map((option) => option.value) : select.value);
  }
  function nativeInvalid(event) {
    event.preventDefault();
    $.set(invalid, true);
    const select = event.currentTarget;
    const firstInvalid = select.form ? [...select.form.elements].find((element) => "willValidate" in element && element.willValidate && !element.validity.valid) : select;
    if (firstInvalid === select) select.parentElement?.querySelector("[data-search-select-trigger]")?.focus();
  }
  function change(next) {
    value(next);
    $.set(invalid, false);
    if (multiple()) $$props.onvaluechange?.(Array.isArray(next) ? next : []);
    else $$props.onvaluechange?.(typeof next === "string" ? next : "");
  }
  function changeOpen(next) {
    open(next);
    $.set(query, "");
    $$props.onopenchange?.(next);
  }
  async function choose(next) {
    const changed = Array.isArray(next) ? next.find((id) => !$.get(selected).includes(id)) ?? $.get(selected).find((id) => !next.includes(id)) : next;
    change(next);
    if (!multiple()) {
      changeOpen(false);
      return;
    }
    $.set(query, $$props.options.find((option) => option.value === changed)?.label ?? "", true);
    await tick();
    $.set(query, "");
  }
  function searchKeydown(event) {
    if (event.key !== "Tab") return;
    event.stopPropagation();
    tabExit = !event.shiftKey;
    if (event.shiftKey) event.preventDefault();
    else $.get(nativeSelect)?.parentElement?.querySelector("[data-search-select-trigger]")?.focus();
    if (open()) changeOpen(false);
  }
  function remove(id, event) {
    const current = event.currentTarget;
    current.closest("[data-search-select]")?.querySelector("[data-search-select-trigger]")?.focus();
    change(multiple() ? $.get(selected).filter((candidate) => candidate !== id) : "");
  }
  function clear(event) {
    event.currentTarget.closest("[data-search-select]")?.querySelector("[data-search-select-trigger]")?.focus();
    change(multiple() ? [] : "");
  }
  const portal = portalAppearance(() => open());
  {
    const children = ($$anchor2, control = $.noop) => {
      const choices = ($$anchor3) => {
        var fragment_1 = root_5();
        var node = $.first_child(fragment_1);
        {
          const child = ($$anchor4, $$arg0) => {
            let props = () => ($$arg0?.()).props;
            var input_1 = root();
            $.attribute_effect(
              input_1,
              () => ({
                ...props(),
                "aria-expanded": $.get(filtered).length > 0,
                "aria-controls": $.get(filtered).length ? listId : void 0,
                "aria-activedescendant": $.get(filtered).length && typeof props()["aria-activedescendant"] === "string" ? props()["aria-activedescendant"] : void 0
              }),
              void 0,
              void 0,
              void 0,
              void 0,
              true
            );
            $.append($$anchor4, input_1);
          };
          let $02 = $.derived(() => `Search ${$$props.label}`);
          let $1 = $.derived(() => input({ size: controlSize(), class: styles.search() }));
          $.component(node, () => Bits.Input, ($$anchor4, Bits_Input) => {
            Bits_Input($$anchor4, {
              get "aria-label"() {
                return $.get($02);
              },
              get "aria-controls"() {
                return listId;
              },
              get placeholder() {
                return searchPlaceholder();
              },
              get class() {
                return $.get($1);
              },
              onkeydown: searchKeydown,
              oninput: (event) => $.set(query, event.currentTarget.value, true),
              child,
              $$slots: { child: true }
            });
          });
        }
        var node_1 = $.sibling(node, 2);
        {
          var consequent_2 = ($$anchor4) => {
            var fragment_2 = $.comment();
            var node_2 = $.first_child(fragment_2);
            {
              let $02 = $.derived(() => styles.list());
              $.component(node_2, () => Bits.ContentStatic, ($$anchor5, Bits_ContentStatic) => {
                Bits_ContentStatic($$anchor5, {
                  get id() {
                    return listId;
                  },
                  get "aria-label"() {
                    return $$props.label;
                  },
                  get class() {
                    return $.get($02);
                  },
                  onEscapeKeydown: (event) => {
                    event.preventDefault();
                    changeOpen(false);
                  },
                  children: ($$anchor6, $$slotProps) => {
                    var fragment_3 = $.comment();
                    var node_3 = $.first_child(fragment_3);
                    $.component(node_3, () => Bits.Viewport, ($$anchor7, Bits_Viewport) => {
                      Bits_Viewport($$anchor7, {
                        children: ($$anchor8, $$slotProps2) => {
                          var fragment_4 = $.comment();
                          var node_4 = $.first_child(fragment_4);
                          $.each(node_4, 17, () => $.get(filtered), (option) => option.value, ($$anchor9, option) => {
                            var fragment_5 = $.comment();
                            var node_5 = $.first_child(fragment_5);
                            {
                              let $03 = $.derived(() => $.get(option).disabled || void 0);
                              let $1 = $.derived(() => styles.item());
                              $.component(node_5, () => Bits.Item, ($$anchor10, Bits_Item) => {
                                Bits_Item($$anchor10, {
                                  get value() {
                                    return $.get(option).value;
                                  },
                                  get label() {
                                    return $.get(option).label;
                                  },
                                  get disabled() {
                                    return $.get(option).disabled;
                                  },
                                  get "aria-disabled"() {
                                    return $.get($03);
                                  },
                                  get class() {
                                    return $.get($1);
                                  },
                                  children: ($$anchor11, $$slotProps3) => {
                                    var fragment_6 = root_3();
                                    var span = $.first_child(fragment_6);
                                    var text = $.child(span, true);
                                    var node_6 = $.sibling(text);
                                    {
                                      var consequent = ($$anchor12) => {
                                        var span_1 = root_1();
                                        var text_1 = $.only_child(span_1, true);
                                        $.template_effect(
                                          ($04) => {
                                            $.set_class(span_1, 1, $04);
                                            $.set_text(text_1, $.get(option).description);
                                          },
                                          [() => $.clsx(styles.description())]
                                        );
                                        $.append($$anchor12, span_1);
                                      };
                                      $.if(node_6, ($$render) => {
                                        if ($.get(option).description) $$render(consequent);
                                      });
                                    }
                                    $.reset(span);
                                    var node_7 = $.sibling(span, 2);
                                    {
                                      var consequent_1 = ($$anchor12) => {
                                        var fragment_7 = root_2();
                                        $.next();
                                        $.append($$anchor12, fragment_7);
                                      };
                                      var d = $.derived(() => $.get(selected).includes($.get(option).value));
                                      $.if(node_7, ($$render) => {
                                        if ($.get(d)) $$render(consequent_1);
                                      });
                                    }
                                    $.template_effect(
                                      ($04) => {
                                        $.set_class(span, 1, $04);
                                        $.set_text(text, $.get(option).label);
                                      },
                                      [() => $.clsx(styles.option())]
                                    );
                                    $.append($$anchor11, fragment_6);
                                  },
                                  $$slots: { default: true }
                                });
                              });
                            }
                            $.append($$anchor9, fragment_5);
                          });
                          $.append($$anchor8, fragment_4);
                        },
                        $$slots: { default: true }
                      });
                    });
                    $.append($$anchor6, fragment_3);
                  },
                  $$slots: { default: true }
                });
              });
            }
            $.append($$anchor4, fragment_2);
          };
          var alternate = ($$anchor4) => {
            var span_2 = root_4();
            var text_2 = $.only_child(span_2, true);
            $.template_effect(
              ($02) => {
                $.set_class(span_2, 1, $02);
                $.set_text(text_2, emptyText());
              },
              [() => $.clsx(styles.empty())]
            );
            $.append($$anchor4, span_2);
          };
          $.if(node_1, ($$render) => {
            if ($.get(filtered).length) $$render(consequent_2);
            else $$render(alternate, -1);
          });
        }
        $.append($$anchor3, fragment_1);
      };
      var div = root_14();
      {
        const nativeOptions = ($$anchor3) => {
          var fragment_8 = $.comment();
          var node_8 = $.first_child(fragment_8);
          $.each(node_8, 17, () => $$props.options, (option) => option.value, ($$anchor4, option) => {
            var option_1 = root_6();
            var text_3 = $.only_child(option_1, true);
            var option_1_value = {};
            $.template_effect(() => {
              option_1.disabled = $.get(option).disabled;
              $.set_text(text_3, $.get(option).label);
              if (option_1_value !== (option_1_value = $.get(option).value)) {
                option_1.value = (option_1.__value = option_1_value) ?? "";
              }
            });
            $.append($$anchor4, option_1);
          });
          $.append($$anchor3, fragment_8);
        };
        var node_9 = $.child(div);
        {
          var consequent_3 = ($$anchor3) => {
            var select_1 = root_7();
            $.customizable_select(select_1, () => {
              var anchor_1 = $.child(select_1);
              var fragment_9 = $.comment();
              var node_10 = $.first_child(fragment_9);
              nativeOptions(node_10);
              $.append(anchor_1, fragment_9);
            });
            $.bind_this(select_1, ($$value) => $.set(nativeSelect, $$value), () => $.get(nativeSelect));
            $.init_select(select_1);
            $.template_effect(() => {
              $.set_attribute(select_1, "name", $$props.name);
              select_1.disabled = disabled();
              select_1.required = required();
            });
            $.delegated("change", select_1, nativeChange);
            $.event("invalid", select_1, nativeInvalid);
            $.bind_select_value(select_1, value);
            $.append($$anchor3, select_1);
          };
          var alternate_1 = ($$anchor3) => {
            var select_2 = root_8();
            $.customizable_select(select_2, () => {
              var anchor_2 = $.child(select_2);
              var fragment_10 = select_content();
              var option_2 = $.first_child(fragment_10);
              var text_4 = $.only_child(option_2, true);
              option_2.value = option_2.__value = "";
              var node_11 = $.sibling(option_2);
              nativeOptions(node_11);
              $.template_effect(() => $.set_text(text_4, placeholder()));
              $.append(anchor_2, fragment_10);
            });
            $.bind_this(select_2, ($$value) => $.set(nativeSelect, $$value), () => $.get(nativeSelect));
            $.init_select(select_2);
            $.template_effect(() => {
              $.set_attribute(select_2, "name", $$props.name);
              select_2.disabled = disabled();
              select_2.required = required();
            });
            $.delegated("change", select_2, nativeChange);
            $.event("invalid", select_2, nativeInvalid);
            $.bind_select_value(select_2, value);
            $.append($$anchor3, select_2);
          };
          $.if(node_9, ($$render) => {
            if (multiple()) $$render(consequent_3);
            else $$render(alternate_1, -1);
          });
        }
        var div_1 = $.sibling(node_9, 2);
        $.attribute_effect(div_1, ($02) => ({ ...portal.anchor, class: $02 }), [() => styles.row()]);
        var node_12 = $.child(div_1);
        $.component(node_12, () => Popover.Root, ($$anchor3, Popover_Root) => {
          Popover_Root($$anchor3, {
            onOpenChange: changeOpen,
            get open() {
              return open();
            },
            set open($$value) {
              open($$value);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_11 = root_5();
              var node_13 = $.first_child(fragment_11);
              {
                const child = ($$anchor5, $$arg0) => {
                  let props = () => ($$arg0?.()).props;
                  {
                    let $02 = $.derived(() => `${$.get(summary)}, ${$$props.label}${required() ? ", required" : ""}`);
                    let $1 = $.derived(() => input({
                      size: controlSize(),
                      class: styles.trigger({ class: $$props.triggerClass })
                    }));
                    Button($$anchor5, $.spread_props(props, {
                      get id() {
                        return control().id;
                      },
                      get disabled() {
                        return disabled();
                      },
                      get size() {
                        return controlSize();
                      },
                      get "aria-label"() {
                        return $.get($02);
                      },
                      get "aria-describedby"() {
                        return control()["aria-describedby"];
                      },
                      get "aria-invalid"() {
                        return control()["aria-invalid"];
                      },
                      get "aria-errormessage"() {
                        return control()["aria-errormessage"];
                      },
                      get class() {
                        return $.get($1);
                      },
                      onkeydown: (event) => {
                        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                          event.preventDefault();
                          changeOpen(true);
                        }
                      },
                      "data-search-select-trigger": true,
                      children: ($$anchor6, $$slotProps2) => {
                        var fragment_13 = root_9();
                        var span_3 = $.first_child(fragment_13);
                        var text_5 = $.only_child(span_3, true);
                        $.next(2);
                        $.template_effect(
                          ($03) => {
                            $.set_class(span_3, 1, $03);
                            $.set_text(text_5, $.get(summary));
                          },
                          [
                            () => $.clsx(styles.summary({
                              class: !$.get(selected).length ? styles.placeholder() : void 0
                            }))
                          ]
                        );
                        $.append($$anchor6, fragment_13);
                      },
                      $$slots: { default: true }
                    }));
                  }
                };
                $.component(node_13, () => Popover.Trigger, ($$anchor5, Popover_Trigger) => {
                  Popover_Trigger($$anchor5, { child, $$slots: { child: true } });
                });
              }
              var node_14 = $.sibling(node_13, 2);
              $.component(node_14, () => Popover.Portal, ($$anchor5, Popover_Portal) => {
                Popover_Portal($$anchor5, {
                  get to() {
                    return portal.container;
                  },
                  children: ($$anchor6, $$slotProps2) => {
                    var fragment_14 = $.comment();
                    var node_15 = $.first_child(fragment_14);
                    {
                      let $02 = $.derived(() => popover({ class: styles.content({ class: $$props.contentClass }) }));
                      $.component(node_15, () => Popover.Content, ($$anchor7, Popover_Content) => {
                        Popover_Content($$anchor7, $.spread_props(() => portal.attributes, {
                          get "aria-label"() {
                            return $$props.label;
                          },
                          sideOffset: 8,
                          collisionPadding: 8,
                          align: "start",
                          trapFocus: false,
                          get customAnchor() {
                            return $.get(anchor);
                          },
                          onCloseAutoFocus: (event) => {
                            if (tabExit || focusMovedOutside($.get(anchor), "[data-search-select-surface]")) event.preventDefault();
                            tabExit = false;
                          },
                          get class() {
                            return $.get($02);
                          },
                          "data-search-select-surface": true,
                          children: ($$anchor8, $$slotProps3) => {
                            var fragment_15 = $.comment();
                            var node_16 = $.first_child(fragment_15);
                            {
                              var consequent_4 = ($$anchor9) => {
                                var fragment_16 = $.comment();
                                var node_17 = $.first_child(fragment_16);
                                {
                                  let $03 = $.derived(() => [...$$props.options]);
                                  $.component(node_17, () => Bits.Root, ($$anchor10, Bits_Root) => {
                                    Bits_Root($$anchor10, {
                                      type: "multiple",
                                      get value() {
                                        return $.get(selected);
                                      },
                                      onValueChange: choose,
                                      get inputValue() {
                                        return $.get(query);
                                      },
                                      get items() {
                                        return $.get($03);
                                      },
                                      open: true,
                                      onOpenChange: (next) => {
                                        if (!next && open()) changeOpen(false);
                                      },
                                      children: ($$anchor11, $$slotProps4) => {
                                        choices($$anchor11);
                                      },
                                      $$slots: { default: true }
                                    });
                                  });
                                }
                                $.append($$anchor9, fragment_16);
                              };
                              var alternate_2 = ($$anchor9) => {
                                var fragment_18 = $.comment();
                                var node_18 = $.first_child(fragment_18);
                                {
                                  let $03 = $.derived(() => typeof value() === "string" ? value() : "");
                                  let $1 = $.derived(() => [...$$props.options]);
                                  $.component(node_18, () => Bits.Root, ($$anchor10, Bits_Root_1) => {
                                    Bits_Root_1($$anchor10, {
                                      type: "single",
                                      get value() {
                                        return $.get($03);
                                      },
                                      onValueChange: choose,
                                      get inputValue() {
                                        return $.get(query);
                                      },
                                      get items() {
                                        return $.get($1);
                                      },
                                      allowDeselect: false,
                                      open: true,
                                      onOpenChange: (next) => {
                                        if (!next && open()) changeOpen(false);
                                      },
                                      children: ($$anchor11, $$slotProps4) => {
                                        choices($$anchor11);
                                      },
                                      $$slots: { default: true }
                                    });
                                  });
                                }
                                $.append($$anchor9, fragment_18);
                              };
                              $.if(node_16, ($$render) => {
                                if (multiple()) $$render(consequent_4);
                                else $$render(alternate_2, -1);
                              });
                            }
                            $.append($$anchor8, fragment_15);
                          },
                          $$slots: { default: true }
                        }));
                      });
                    }
                    $.append($$anchor6, fragment_14);
                  },
                  $$slots: { default: true }
                });
              });
              $.append($$anchor4, fragment_11);
            },
            $$slots: { default: true }
          });
        });
        var node_19 = $.sibling(node_12, 2);
        {
          var consequent_5 = ($$anchor3) => {
            {
              let $02 = $.derived(() => styles.clear());
              let $1 = $.derived(() => `Clear ${$$props.label}`);
              let $2 = $.derived(() => `Clear ${$$props.label}`);
              Button($$anchor3, {
                variant: "ghost",
                get size() {
                  return controlSize();
                },
                get disabled() {
                  return disabled();
                },
                get class() {
                  return $.get($02);
                },
                get "aria-label"() {
                  return $.get($1);
                },
                get title() {
                  return $.get($2);
                },
                onclick: clear,
                "data-search-select-clear": true,
                children: ($$anchor4, $$slotProps) => {
                  var span_4 = root_10();
                  $.append($$anchor4, span_4);
                },
                $$slots: { default: true }
              });
            }
          };
          $.if(node_19, ($$render) => {
            if (clearable() && $.get(selected).length) $$render(consequent_5);
          });
        }
        $.reset(div_1);
        $.bind_this(div_1, ($$value) => $.set(anchor, $$value), () => $.get(anchor));
        var node_20 = $.sibling(div_1, 2);
        {
          var consequent_6 = ($$anchor3) => {
            var ul = root_13();
            $.each(ul, 22, () => $.get(selected), (id) => id, ($$anchor4, id, index) => {
              var li = root_12();
              var node_21 = $.child(li);
              {
                let $02 = $.derived(() => styles.chip());
                let $1 = $.derived(() => `${$.get(selectedLabels)[$.get(index)]}, remove from ${$$props.label}`);
                Button(node_21, {
                  variant: "secondary",
                  size: "sm",
                  get class() {
                    return $.get($02);
                  },
                  get disabled() {
                    return disabled();
                  },
                  get "aria-label"() {
                    return $.get($1);
                  },
                  onclick: (event) => remove(id, event),
                  "data-search-select-chip": true,
                  children: ($$anchor5, $$slotProps) => {
                    var fragment_21 = root_11();
                    var span_5 = $.first_child(fragment_21);
                    var text_6 = $.only_child(span_5, true);
                    $.next();
                    $.template_effect(() => $.set_text(text_6, $.get(selectedLabels)[$.get(index)]));
                    $.append($$anchor5, fragment_21);
                  },
                  $$slots: { default: true }
                });
              }
              $.reset(li);
              $.append($$anchor4, li);
            });
            $.reset(ul);
            $.template_effect(
              ($02) => {
                $.set_class(ul, 1, $02);
                $.set_attribute(ul, "aria-label", `Selected ${$$props.label}`);
              },
              [() => $.clsx(styles.chips())]
            );
            $.append($$anchor3, ul);
          };
          $.if(node_20, ($$render) => {
            if (multiple() && $.get(selected).length) $$render(consequent_6);
          });
        }
        var span_6 = $.sibling(node_20, 2);
        var text_7 = $.only_child(span_6, true);
        $.reset(div);
        $.template_effect(($02) => $.set_text(text_7, $02), [
          () => $.get(selectedLabels).length ? $.get(selectedLabels).join(", ") : "No options selected"
        ]);
      }
      $.template_effect(($02) => $.set_attribute(div, "data-multiple", multiple()), [
        () => $.get(selectedLabels).length ? $.get(selectedLabels).join(", ") : "No options selected"
      ]);
      $.append($$anchor2, div);
    };
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    Field($$anchor, {
      get label() {
        return $$props.label;
      },
      get help() {
        return $$props.help;
      },
      get error() {
        return $.get(fieldError);
      },
      get required() {
        return required();
      },
      get class() {
        return $.get($0);
      },
      children,
      $$slots: { default: true }
    });
  }
  $.pop();
}
$.delegate(["change"]);
export {
  SearchSelect as default
};
