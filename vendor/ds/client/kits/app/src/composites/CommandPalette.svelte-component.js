import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { tick } from "svelte";
import { Combobox as Bits } from "bits-ui";
import { Button, Dialog, Field, Kbd, Popover, quietControl } from "@reddb-io/design-system/base";
import { input, combobox } from "@reddb-io/design-system/base/recipes";
import { commandGroups } from "./command-palette.behavior.js";
import { commandPalette } from "./command-palette.variants.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<span aria-hidden="true"></span>`);
var root_2 = $.from_html(`<span><span> </span> <!></span> <!>`, 1);
var root_3 = $.from_html(`<!> <!>`, 1);
var root_4 = $.from_html(`<p role="status"> </p>`);
var root_5 = $.from_html(`<!> <!> <!>`, 1);
var root_6 = $.from_html(`<div data-command-palette=""><!></div>`);
function CommandPalette($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  const search = ($$anchor2) => {
    var fragment = $.comment();
    var node = $.first_child(fragment);
    {
      var consequent_4 = ($$anchor3) => {
        {
          const children = ($$anchor4, control = $.noop) => {
            var fragment_2 = $.comment();
            var node_1 = $.first_child(fragment_2);
            {
              let $02 = $.derived(() => commands().map((command) => ({ value: command.id, label: command.label })));
              $.component(node_1, () => Bits.Root, ($$anchor5, Bits_Root) => {
                Bits_Root($$anchor5, {
                  type: "single",
                  get items() {
                    return $.get($02);
                  },
                  get disabled() {
                    return disabled();
                  },
                  get inputValue() {
                    return $.get(query);
                  },
                  open: true,
                  onValueChange: choose,
                  get value() {
                    return $.get(value);
                  },
                  set value($$value) {
                    $.set(value, $$value, true);
                  },
                  children: ($$anchor6, $$slotProps) => {
                    var fragment_3 = root_5();
                    var node_2 = $.first_child(fragment_3);
                    {
                      let $03 = $.derived(() => `${uid}-commands`);
                      let $1 = $.derived(() => input({ class: $$props.inputClass }));
                      $.component(node_2, () => Bits.Input, ($$anchor7, Bits_Input) => {
                        Bits_Input($$anchor7, $.spread_props(control, {
                          get "aria-controls"() {
                            return $.get($03);
                          },
                          get placeholder() {
                            return $$props.placeholder;
                          },
                          get class() {
                            return $.get($1);
                          },
                          oninput: (event) => $.set(query, event.currentTarget.value, true),
                          onkeydown: (event) => {
                            if (event.key === "Escape") {
                              event.preventDefault();
                              open(false);
                              $$props.onopenchange?.(false);
                            }
                          }
                        }));
                      });
                    }
                    var node_3 = $.sibling(node_2, 2);
                    {
                      let $03 = $.derived(() => `${uid}-commands`);
                      let $1 = $.derived(() => s.list());
                      $.component(node_3, () => Bits.ContentStatic, ($$anchor7, Bits_ContentStatic) => {
                        Bits_ContentStatic($$anchor7, {
                          get id() {
                            return $.get($03);
                          },
                          get "aria-label"() {
                            return $$props.label;
                          },
                          get class() {
                            return $.get($1);
                          },
                          onEscapeKeydown: (event) => {
                            event.preventDefault();
                            open(false);
                            $$props.onopenchange?.(false);
                          },
                          interactOutsideBehavior: "defer-otherwise-ignore",
                          children: ($$anchor8, $$slotProps2) => {
                            var fragment_4 = $.comment();
                            var node_4 = $.first_child(fragment_4);
                            $.component(node_4, () => Bits.Viewport, ($$anchor9, Bits_Viewport) => {
                              Bits_Viewport($$anchor9, {
                                class: "overflow-visible!",
                                children: ($$anchor10, $$slotProps3) => {
                                  var fragment_5 = $.comment();
                                  var node_5 = $.first_child(fragment_5);
                                  $.each(node_5, 17, () => $.get(groups), (group) => group.label, ($$anchor11, group) => {
                                    var fragment_6 = $.comment();
                                    var node_6 = $.first_child(fragment_6);
                                    {
                                      let $04 = $.derived(() => s.group());
                                      $.component(node_6, () => Bits.Group, ($$anchor12, Bits_Group) => {
                                        Bits_Group($$anchor12, {
                                          get class() {
                                            return $.get($04);
                                          },
                                          children: ($$anchor13, $$slotProps4) => {
                                            var fragment_7 = root_3();
                                            var node_7 = $.first_child(fragment_7);
                                            {
                                              var consequent = ($$anchor14) => {
                                                var fragment_8 = $.comment();
                                                var node_8 = $.first_child(fragment_8);
                                                {
                                                  let $05 = $.derived(() => s.heading());
                                                  $.component(node_8, () => Bits.GroupHeading, ($$anchor15, Bits_GroupHeading) => {
                                                    Bits_GroupHeading($$anchor15, {
                                                      get class() {
                                                        return $.get($05);
                                                      },
                                                      children: ($$anchor16, $$slotProps5) => {
                                                        $.next();
                                                        var text = $.text();
                                                        $.template_effect(() => $.set_text(text, $.get(group).label));
                                                        $.append($$anchor16, text);
                                                      },
                                                      $$slots: { default: true }
                                                    });
                                                  });
                                                }
                                                $.append($$anchor14, fragment_8);
                                              };
                                              $.if(node_7, ($$render) => {
                                                if ($.get(group).label) $$render(consequent);
                                              });
                                            }
                                            var node_9 = $.sibling(node_7, 2);
                                            $.each(node_9, 17, () => $.get(group).items, (command) => command.id, ($$anchor14, command) => {
                                              var fragment_10 = $.comment();
                                              var node_10 = $.first_child(fragment_10);
                                              {
                                                let $05 = $.derived(() => $.get(command).disabled || void 0);
                                                let $12 = $.derived(() => quietControl({ ink: "foreground", class: `group/command ${c.item()}` }));
                                                $.component(node_10, () => Bits.Item, ($$anchor15, Bits_Item) => {
                                                  Bits_Item($$anchor15, {
                                                    get value() {
                                                      return $.get(command).id;
                                                    },
                                                    get label() {
                                                      return $.get(command).label;
                                                    },
                                                    get disabled() {
                                                      return $.get(command).disabled;
                                                    },
                                                    get "aria-disabled"() {
                                                      return $.get($05);
                                                    },
                                                    get class() {
                                                      return $.get($12);
                                                    },
                                                    children: ($$anchor16, $$slotProps5) => {
                                                      var fragment_11 = root_2();
                                                      var span = $.first_child(fragment_11);
                                                      var span_1 = $.child(span);
                                                      var text_1 = $.only_child(span_1, true);
                                                      var node_11 = $.sibling(span_1, 2);
                                                      {
                                                        var consequent_1 = ($$anchor17) => {
                                                          var span_2 = root();
                                                          var text_2 = $.only_child(span_2, true);
                                                          $.template_effect(
                                                            ($06) => {
                                                              $.set_class(span_2, 1, $06);
                                                              $.set_text(text_2, $.get(command).description);
                                                            },
                                                            [() => $.clsx(s.description())]
                                                          );
                                                          $.append($$anchor17, span_2);
                                                        };
                                                        $.if(node_11, ($$render) => {
                                                          if ($.get(command).description) $$render(consequent_1);
                                                        });
                                                      }
                                                      $.reset(span);
                                                      var node_12 = $.sibling(span, 2);
                                                      {
                                                        var consequent_2 = ($$anchor17) => {
                                                          var span_3 = root_1();
                                                          $.each(span_3, 21, () => $.get(command).shortcut, $.index, ($$anchor18, key) => {
                                                            {
                                                              let $06 = $.derived(() => [$.get(key)]);
                                                              Kbd($$anchor18, {
                                                                get keys() {
                                                                  return $.get($06);
                                                                },
                                                                size: "sm"
                                                              });
                                                            }
                                                          });
                                                          $.reset(span_3);
                                                          $.template_effect(($06) => $.set_class(span_3, 1, $06), [() => $.clsx(s.keys())]);
                                                          $.append($$anchor17, span_3);
                                                        };
                                                        $.if(node_12, ($$render) => {
                                                          if ($.get(command).shortcut?.length) $$render(consequent_2);
                                                        });
                                                      }
                                                      $.template_effect(
                                                        ($06) => {
                                                          $.set_class(span, 1, $06);
                                                          $.set_text(text_1, $.get(command).label);
                                                        },
                                                        [() => $.clsx(s.identity())]
                                                      );
                                                      $.append($$anchor16, fragment_11);
                                                    },
                                                    $$slots: { default: true }
                                                  });
                                                });
                                              }
                                              $.append($$anchor14, fragment_10);
                                            });
                                            $.append($$anchor13, fragment_7);
                                          },
                                          $$slots: { default: true }
                                        });
                                      });
                                    }
                                    $.append($$anchor11, fragment_6);
                                  });
                                  $.append($$anchor10, fragment_5);
                                },
                                $$slots: { default: true }
                              });
                            });
                            $.append($$anchor8, fragment_4);
                          },
                          $$slots: { default: true }
                        });
                      });
                    }
                    var node_13 = $.sibling(node_3, 2);
                    {
                      var consequent_3 = ($$anchor7) => {
                        var p = root_4();
                        var text_3 = $.only_child(p, true);
                        $.template_effect(
                          ($03) => {
                            $.set_class(p, 1, $03);
                            $.set_text(text_3, emptyLabel());
                          },
                          [() => $.clsx(c.empty())]
                        );
                        $.append($$anchor7, p);
                      };
                      $.if(node_13, ($$render) => {
                        if (!$.get(groups).length) $$render(consequent_3);
                      });
                    }
                    $.append($$anchor6, fragment_3);
                  },
                  $$slots: { default: true }
                });
              });
            }
            $.append($$anchor4, fragment_2);
          };
          let $0 = $.derived(() => s.search());
          Field($$anchor3, {
            get label() {
              return $$props.label;
            },
            get class() {
              return $.get($0);
            },
            children,
            $$slots: { default: true }
          });
        }
      };
      $.if(node, ($$render) => {
        if (open()) $$render(consequent_4);
      });
    }
    $.append($$anchor2, fragment);
  };
  let commands = $.prop($$props, "commands", 19, () => []), open = $.prop($$props, "open", 15, false), disabled = $.prop($$props, "disabled", 3, false), presentation = $.prop($$props, "presentation", 3, "popover"), emptyLabel = $.prop($$props, "emptyLabel", 3, "No matching commands");
  const s = commandPalette();
  const c = combobox();
  let query = $.state("");
  let value = $.state("");
  const groups = $.derived(() => commandGroups(commands(), $.get(query)));
  function choose(id) {
    const command = commands().find((item) => item.id === id);
    if (!command || command.disabled) return;
    if (presentation() === "popover") {
      command.onselect?.();
      $$props.onselect?.(command);
    }
    open(false);
    $$props.onopenchange?.(false);
    $.set(value, "");
    $.set(query, "");
    if (presentation() === "dialog") {
      void tick().then(() => {
        command.onselect?.();
        $$props.onselect?.(command);
      });
    }
  }
  $.user_effect(() => {
    if (!open()) {
      $.set(query, "");
      $.set(value, "");
    }
  });
  var div = root_6();
  var node_14 = $.child(div);
  {
    var consequent_6 = ($$anchor2) => {
      var fragment_13 = root_3();
      var node_15 = $.first_child(fragment_13);
      {
        var consequent_5 = ($$anchor3) => {
          Button($$anchor3, {
            size: "sm",
            get disabled() {
              return disabled();
            },
            "aria-haspopup": "dialog",
            get "aria-expanded"() {
              return open();
            },
            onclick: () => {
              open(true);
              $$props.onopenchange?.(true);
            },
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_4 = $.text();
              $.template_effect(() => $.set_text(text_4, $$props.triggerLabel));
              $.append($$anchor4, text_4);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_15, ($$render) => {
          if ($$props.triggerLabel) $$render(consequent_5);
        });
      }
      var node_16 = $.sibling(node_15, 2);
      {
        let $0 = $.derived(() => s.content({ class: $$props.contentClass }));
        Dialog(node_16, {
          get title() {
            return $$props.contentLabel;
          },
          get onopenchange() {
            return $$props.onopenchange;
          },
          initialFocus: "body",
          get class() {
            return $.get($0);
          },
          get open() {
            return open();
          },
          set open($$value) {
            open($$value);
          },
          children: ($$anchor3, $$slotProps) => {
            search($$anchor3);
          },
          $$slots: { default: true }
        });
      }
      $.append($$anchor2, fragment_13);
    };
    var alternate = ($$anchor2) => {
      {
        let $0 = $.derived(() => $$props.triggerLabel ?? $$props.contentLabel);
        let $1 = $.derived(() => s.content({ class: $$props.contentClass }));
        Popover($$anchor2, {
          get triggerLabel() {
            return $.get($0);
          },
          get contentLabel() {
            return $$props.contentLabel;
          },
          get disabled() {
            return disabled();
          },
          get onopenchange() {
            return $$props.onopenchange;
          },
          get class() {
            return $.get($1);
          },
          get open() {
            return open();
          },
          set open($$value) {
            open($$value);
          },
          children: ($$anchor3, $$slotProps) => {
            search($$anchor3);
          },
          $$slots: { default: true }
        });
      }
    };
    $.if(node_14, ($$render) => {
      if (presentation() === "dialog") $$render(consequent_6);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(s.root({ class: $$props.class }))]);
  $.append($$anchor, div);
  $.pop();
}
export {
  CommandPalette as default
};
