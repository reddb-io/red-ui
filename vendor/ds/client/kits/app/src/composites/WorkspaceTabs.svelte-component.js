import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Tabs as Bits } from "bits-ui";
import { Button, quietControl } from "@reddb-io/design-system/base";
import { workspaceTabs, workspaceSelection, mountWorkspaceFocus } from "../core/workspace-tabs.js";
import { workspaceTabsAppearance } from "../workspace-tabs.variants.js";
var root_1 = $.from_html(`<span aria-hidden="true"> </span><span class="sr-only"> </span>`, 1);
var root_2 = $.from_html(`<span class="min-w-0 truncate"> </span> <!>`, 1);
var root_3 = $.from_html(`<a><!></a>`);
var root_4 = $.from_html(`<button><!></button>`);
var root_5 = $.from_html(`<span aria-hidden="true">\xD7</span>`);
var root_6 = $.from_html(`<div><!></div>`);
var root_7 = $.from_html(`<span aria-hidden="true">+</span>`);
var root_8 = $.from_html(`<div><div data-workspace-scroll=""><!> <!></div> <!></div> <!>`, 1);
var root_9 = $.from_html(`<p> </p>`);
var root_10 = $.from_html(`<div data-workspace-tabs=""><!> <!></div>`);
function WorkspaceTabs($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let createLabel = $.prop($$props, "createLabel", 3, "New document"), closeLabel = $.prop($$props, "closeLabel", 3, "Close"), dirtyLabel = $.prop($$props, "dirtyLabel", 3, "Unsaved changes"), busyLabel = $.prop($$props, "busyLabel", 3, "Running"), emptyLabel = $.prop($$props, "emptyLabel", 3, "No open documents");
  const s = workspaceTabsAppearance();
  let local = $.state(null);
  let root;
  let focus;
  const documents = $.derived(() => workspaceTabs($$props.items));
  const active = $.derived(() => workspaceSelection($.get(documents), $$props.selected === void 0 ? $.get(local) : $$props.selected));
  function select(id) {
    if (id === $.get(active)) return;
    if ($$props.selected === void 0) $.set(local, id, true);
    $$props.onselectedchange?.(id);
  }
  function requestClose(id) {
    const item = $.get(documents).find((item2) => item2.id === id);
    if (item && !item.disabled && item.closable !== false) $$props.oncloserequest?.(id);
  }
  $.user_effect(() => {
    focus = mountWorkspaceFocus(root);
    return () => focus?.destroy();
  });
  $.user_effect(() => {
    focus?.sync($.get(documents), $.get(active));
  });
  var div = root_10();
  var node = $.child(div);
  {
    let $0 = $.derived(() => $.get(documents).some((item) => item.href) ? "manual" : "automatic");
    $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
      Bits_Root($$anchor2, {
        class: "min-h-0 flex flex-1 flex-col",
        get value() {
          return $.get(active);
        },
        onValueChange: select,
        get activationMode() {
          return $.get($0);
        },
        loop: true,
        children: ($$anchor3, $$slotProps) => {
          var fragment = root_8();
          var div_1 = $.first_child(fragment);
          var div_2 = $.child(div_1);
          let styles;
          var node_1 = $.child(div_2);
          {
            let $02 = $.derived(() => s.list());
            $.component(node_1, () => Bits.List, ($$anchor4, Bits_List) => {
              Bits_List($$anchor4, {
                get "aria-label"() {
                  return $$props.label;
                },
                get class() {
                  return $.get($02);
                },
                onkeydown: (event) => {
                  if (event.key !== "Delete" || !(event.target instanceof HTMLElement) || event.target.getAttribute("role") !== "tab") return;
                  const id = event.target.dataset.workspaceTab;
                  if (id && $$props.oncloserequest) {
                    event.preventDefault();
                    requestClose(id);
                  }
                },
                children: ($$anchor5, $$slotProps2) => {
                  var fragment_1 = $.comment();
                  var node_2 = $.first_child(fragment_1);
                  $.each(node_2, 17, () => $.get(documents), (item) => item.id, ($$anchor6, item) => {
                    var fragment_2 = $.comment();
                    var node_3 = $.first_child(fragment_2);
                    {
                      const child = ($$anchor7, $$arg0) => {
                        let props = () => ($$arg0?.()).props;
                        const identity = ($$anchor8) => {
                          var fragment_3 = root_2();
                          var span = $.first_child(fragment_3);
                          var text = $.only_child(span, true);
                          var node_4 = $.sibling(span, 2);
                          {
                            var consequent = ($$anchor9) => {
                              var fragment_4 = root_1();
                              var span_1 = $.first_child(fragment_4);
                              var text_1 = $.only_child(span_1);
                              var span_2 = $.sibling(span_1);
                              var text_2 = $.only_child(span_2, true);
                              $.template_effect(
                                ($04, $12, $22) => {
                                  $.set_class(span_1, 1, $04);
                                  $.set_text(text_1, `${$.get(item).dirty ? "\u2022" : ""}${$.get(item).busy ? ` ${busyLabel()}` : ""}`);
                                  $.set_attribute(span_2, "id", $12);
                                  $.set_text(text_2, $22);
                                },
                                [
                                  () => $.clsx(s.status()),
                                  () => `${uid}-${encodeURIComponent($.get(item).id)}-status`,
                                  () => [
                                    $.get(item).dirty ? dirtyLabel() : "",
                                    $.get(item).busy ? busyLabel() : ""
                                  ].filter(Boolean).join(", ")
                                ]
                              );
                              $.append($$anchor9, fragment_4);
                            };
                            $.if(node_4, ($$render) => {
                              if ($.get(item).dirty || $.get(item).busy) $$render(consequent);
                            });
                          }
                          $.template_effect(() => {
                            $.set_attribute(span, "title", $.get(item).label);
                            $.set_text(text, $.get(item).label);
                          });
                          $.append($$anchor8, fragment_3);
                        };
                        var fragment_5 = $.comment();
                        var node_5 = $.first_child(fragment_5);
                        {
                          var consequent_1 = ($$anchor8) => {
                            var a = root_3();
                            var event_handler = (event) => {
                              if ($.get(item).disabled) {
                                event.preventDefault();
                                return;
                              }
                              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                              props().onclick?.(event);
                            };
                            var event_handler_1 = (event) => {
                              if (event.key === " " && !$.get(item).disabled) {
                                event.preventDefault();
                                event.currentTarget.click();
                                return;
                              }
                              if (event.key !== "Enter") props().onkeydown?.(event);
                            };
                            $.attribute_effect(
                              a,
                              ($04) => ({
                                ...props(),
                                class: $04,
                                href: $.get(item).disabled ? void 0 : $.get(item).href,
                                "aria-disabled": $.get(item).disabled || void 0,
                                onclick: event_handler,
                                onkeydown: event_handler_1
                              }),
                              [
                                () => quietControl({ ink: "foreground", class: props().class })
                              ]
                            );
                            var node_6 = $.child(a);
                            identity(node_6);
                            $.reset(a);
                            $.append($$anchor8, a);
                          };
                          var alternate = ($$anchor8) => {
                            var button = root_4();
                            $.attribute_effect(button, ($04) => ({ ...props(), class: $04 }), [
                              () => quietControl({ ink: "foreground", class: props().class })
                            ]);
                            var node_7 = $.child(button);
                            identity(node_7);
                            $.reset(button);
                            $.append($$anchor8, button);
                          };
                          $.if(node_5, ($$render) => {
                            if ($.get(item).href) $$render(consequent_1);
                            else $$render(alternate, -1);
                          });
                        }
                        $.append($$anchor7, fragment_5);
                      };
                      let $03 = $.derived(() => `${$.get(item).label}${$.get(item).busy ? `, ${busyLabel()}` : ""}`);
                      let $1 = $.derived(() => $.get(item).dirty || $.get(item).busy ? `${uid}-${encodeURIComponent($.get(item).id)}-status` : void 0);
                      let $2 = $.derived(() => quietControl({
                        ink: "foreground",
                        class: s.trigger({
                          withClose: !!$$props.oncloserequest && $.get(item).closable !== false
                        })
                      }));
                      $.component(node_3, () => Bits.Trigger, ($$anchor7, Bits_Trigger) => {
                        Bits_Trigger($$anchor7, {
                          get value() {
                            return $.get(item).id;
                          },
                          get disabled() {
                            return $.get(item).disabled;
                          },
                          get "data-workspace-item"() {
                            return $.get(item).id;
                          },
                          get "data-workspace-tab"() {
                            return $.get(item).id;
                          },
                          get "aria-label"() {
                            return $.get($03);
                          },
                          get "aria-describedby"() {
                            return $.get($1);
                          },
                          get class() {
                            return $.get($2);
                          },
                          child,
                          $$slots: { child: true }
                        });
                      });
                    }
                    $.append($$anchor6, fragment_2);
                  });
                  $.append($$anchor5, fragment_1);
                },
                $$slots: { default: true }
              });
            });
          }
          var node_8 = $.sibling(node_1, 2);
          $.each(node_8, 19, () => $.get(documents), (item) => item.id, ($$anchor4, item, index) => {
            var fragment_6 = $.comment();
            var node_9 = $.first_child(fragment_6);
            {
              var consequent_2 = ($$anchor5) => {
                var div_3 = root_6();
                let styles_1;
                var node_10 = $.child(div_3);
                {
                  let $02 = $.derived(() => $.get(active) === $.get(item).id ? 0 : -1);
                  let $1 = $.derived(() => s.closeButton());
                  let $2 = $.derived(() => `${closeLabel()} ${$.get(item).label}`);
                  Button(node_10, {
                    size: "sm",
                    variant: "ghost",
                    get disabled() {
                      return $.get(item).disabled;
                    },
                    get tabindex() {
                      return $.get($02);
                    },
                    get class() {
                      return $.get($1);
                    },
                    get "aria-label"() {
                      return $.get($2);
                    },
                    onclick: () => requestClose($.get(item).id),
                    children: ($$anchor6, $$slotProps2) => {
                      var span_3 = root_5();
                      $.append($$anchor6, span_3);
                    },
                    $$slots: { default: true }
                  });
                }
                $.reset(div_3);
                $.template_effect(
                  ($02) => {
                    $.set_attribute(div_3, "data-workspace-item", $.get(item).id);
                    $.set_class(div_3, 1, $02);
                    styles_1 = $.set_style(div_3, "", styles_1, { "grid-column": $.get(index) + 1 });
                  },
                  [() => $.clsx(s.close())]
                );
                $.append($$anchor5, div_3);
              };
              $.if(node_9, ($$render) => {
                if ($$props.oncloserequest && $.get(item).closable !== false) $$render(consequent_2);
              });
            }
            $.append($$anchor4, fragment_6);
          });
          $.reset(div_2);
          var node_11 = $.sibling(div_2, 2);
          {
            var consequent_3 = ($$anchor4) => {
              {
                let $02 = $.derived(() => s.create());
                Button($$anchor4, {
                  variant: "ghost",
                  size: "sm",
                  get class() {
                    return $.get($02);
                  },
                  get "aria-label"() {
                    return createLabel();
                  },
                  get title() {
                    return createLabel();
                  },
                  get onclick() {
                    return $$props.oncreaterequest;
                  },
                  children: ($$anchor5, $$slotProps2) => {
                    var span_4 = root_7();
                    $.append($$anchor5, span_4);
                  },
                  $$slots: { default: true }
                });
              }
            };
            $.if(node_11, ($$render) => {
              if ($$props.oncreaterequest) $$render(consequent_3);
            });
          }
          $.reset(div_1);
          var node_12 = $.sibling(div_1, 2);
          $.each(node_12, 17, () => $.get(documents), (item) => item.id, ($$anchor4, item) => {
            var fragment_8 = $.comment();
            var node_13 = $.first_child(fragment_8);
            {
              let $02 = $.derived(() => $.get(active) !== $.get(item).id);
              let $1 = $.derived(() => s.panel({ class: $$props.panelClass }));
              $.component(node_13, () => Bits.Content, ($$anchor5, Bits_Content) => {
                Bits_Content($$anchor5, {
                  get value() {
                    return $.get(item).id;
                  },
                  get hidden() {
                    return $.get($02);
                  },
                  get "data-workspace-panel"() {
                    return $.get(item).id;
                  },
                  get class() {
                    return $.get($1);
                  },
                  tabindex: 0,
                  children: ($$anchor6, $$slotProps2) => {
                    var fragment_9 = $.comment();
                    var node_14 = $.first_child(fragment_9);
                    $.snippet(node_14, () => $$props.children ?? $.noop, () => ({ id: $.get(item).id }));
                    $.append($$anchor6, fragment_9);
                  },
                  $$slots: { default: true }
                });
              });
            }
            $.append($$anchor4, fragment_8);
          });
          $.template_effect(
            ($02, $1, $2) => {
              $.set_class(div_1, 1, $02);
              $.set_class(div_2, 1, $1);
              styles = $.set_style(div_2, "", styles, { "grid-template-columns": $2 });
            },
            [
              () => $.clsx(s.header()),
              () => $.clsx(s.frame()),
              () => `repeat(${Math.max($.get(documents).length, 1)},max-content)`
            ]
          );
          $.append($$anchor3, fragment);
        },
        $$slots: { default: true }
      });
    });
  }
  var node_15 = $.sibling(node, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p = root_9();
      var text_3 = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_text(text_3, emptyLabel());
        },
        [() => $.clsx(s.empty())]
      );
      $.append($$anchor2, p);
    };
    $.if(node_15, ($$render) => {
      if (!$.get(documents).length && emptyLabel()) $$render(consequent_4);
    });
  }
  $.reset(div);
  $.bind_this(div, ($$value) => root = $$value, () => root);
  $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(s.root({ class: $$props.class }))]);
  $.append($$anchor, div);
  $.pop();
}
export {
  WorkspaceTabs as default
};
