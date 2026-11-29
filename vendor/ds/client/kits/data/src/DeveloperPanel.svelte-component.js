import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Icon, Tabs, warnDeprecated } from "@reddb-io/design-system/base";
import DeveloperRequestInspector from "./DeveloperRequestInspector.svelte-component.js";
import { clampDeveloperPanelHeight, developerPanelHeightForKey } from "./developer-panel.js";
import { developerPanelClasses as styles } from "./developer-panel.variants.js";
var root_1 = $.from_html(`<div><!><!><!></div>`);
var root_2 = $.from_html(`<div role="separator" tabindex="0" aria-label="Resize developer panel" aria-orientation="horizontal"></div>`);
var root_3 = $.from_html(`<div data-developer-toolbar=""><!></div>`);
var root_4 = $.from_html(`<div><!></div>`);
var root_5 = $.from_html(`<div data-developer-toolbar=""><!><!></div> <div class="flex min-h-0 flex-1 flex-col overflow-hidden"><!> <div><!></div></div>`, 1);
var root_6 = $.from_html(`<!> <!>`, 1);
var root_7 = $.from_html(`<section data-developer-panel=""><!> <!></section>`);
function DeveloperPanel($$anchor, $$props) {
  const panelId = $.props_id();
  $.push($$props, true);
  const panelControls = ($$anchor2) => {
    var div = root_1();
    var node = $.child(div);
    $.snippet(node, () => $$props.headerActions ?? $.noop);
    var node_1 = $.sibling(node);
    {
      let $0 = $.derived(() => $.get(maximized) ? "Restore panel size" : "Maximize panel");
      let $1 = $.derived(() => $.get(maximized) ? "Restore panel size" : "Maximize panel");
      Button(node_1, {
        variant: "ghost",
        size: "md",
        class: "w-[var(--reddb-spatial-control-height-md)] min-w-[var(--reddb-spatial-control-height-md)] p-0",
        get "aria-label"() {
          return $.get($0);
        },
        get title() {
          return $.get($1);
        },
        onclick: () => $.set(maximized, !$.get(maximized)),
        children: ($$anchor3, $$slotProps) => {
          {
            let $02 = $.derived(() => $.get(maximized) ? "restore" : "maximize");
            Icon($$anchor3, {
              get icon() {
                return $.get($02);
              },
              size: "md",
              color: "current",
              "aria-hidden": "true"
            });
          }
        },
        $$slots: { default: true }
      });
    }
    var node_2 = $.sibling(node_1);
    Button(node_2, {
      variant: "ghost",
      size: "lg",
      class: "w-[var(--reddb-spatial-control-height-lg)] min-w-[var(--reddb-spatial-control-height-lg)] p-0",
      "aria-label": "Close",
      title: "Close",
      onclick: toggle,
      children: ($$anchor3, $$slotProps) => {
        Icon($$anchor3, {
          icon: "x",
          size: "md",
          color: "current",
          "aria-hidden": "true"
        });
      },
      $$slots: { default: true }
    });
    $.reset(div);
    $.template_effect(() => $.set_class(div, 1, $.clsx(styles.headerActions)));
    $.append($$anchor2, div);
  };
  let label = $.prop($$props, "label", 3, "Developer panel"), desktopOnly = $.prop($$props, "desktopOnly", 3, false), open = $.prop($$props, "open", 15, false), contained = $.prop($$props, "contained", 3, false), contexts = $.prop($$props, "contexts", 19, () => []), className = $.prop($$props, "class", 3, "");
  let root = $.state(void 0);
  let maximized = $.state(false);
  let resizedHeight = $.state(void 0);
  let measuredHeight = $.state(0);
  let availableHeight = $.state(0);
  let drag = $.state(void 0);
  function available() {
    return contained() ? $.get(root)?.parentElement?.clientHeight ?? 0 : window.innerHeight;
  }
  $.user_effect(() => {
    if (!$.get(root) || !open()) return;
    const element = $.get(root);
    const update = () => {
      $.set(measuredHeight, element.getBoundingClientRect().height, true);
      $.set(availableHeight, available(), true);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (contained() && element.parentElement) observer.observe(element.parentElement);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  });
  function startResize(event) {
    if (event.button !== 0 || !$.get(root)) return;
    event.preventDefault();
    $.set(
      drag,
      {
        y: event.clientY,
        height: $.get(root).getBoundingClientRect().height
      },
      true
    );
    event.currentTarget instanceof HTMLElement && event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveResize(event) {
    if ($.get(drag)) $.set(resizedHeight, clampDeveloperPanelHeight($.get(drag).height + $.get(drag).y - event.clientY, available()), true);
  }
  function resizeKey(event) {
    if (!$.get(root)) return;
    const next = developerPanelHeightForKey(event.key, $.get(root).getBoundingClientRect().height, available());
    if (next !== null) {
      event.preventDefault();
      $.set(resizedHeight, next, true);
    }
  }
  const hasRequests = $.derived(() => $$props.requests !== void 0);
  const entries = $.derived(() => $$props.requests ?? []);
  let context = $.state("requests");
  const contextItems = $.derived(() => [
    ...$.get(hasRequests) ? [{ value: "requests", label: "Requests" }] : [],
    ...contexts().filter((item) => !$.get(hasRequests) || item.value !== "requests")
  ]);
  $.user_effect(() => {
    if ($.get(hasRequests)) warnDeprecated("DeveloperPanel", "requests", "DeveloperRequestInspector inside a Requests context");
  });
  function toggle() {
    open(!open());
    $$props.onopenchange?.(open());
  }
  $.user_effect(() => {
    if (!$.get(root)) return;
    const element = $.get(root);
    const handleHeader = (event) => {
      const target = event.target;
      if (!(target instanceof Element) || target.closest("button, a, input, select, textarea, [role=tab]")) return;
      const header = target.closest("[data-developer-toolbar], [data-tabs-header]");
      if (header && (header.parentElement === element || header.parentElement?.parentElement?.parentElement === element)) toggle();
    };
    element.addEventListener("click", handleHeader);
    return () => element.removeEventListener("click", handleHeader);
  });
  var section = root_7();
  let styles_1;
  var node_3 = $.child(section);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root_2();
      $.template_effect(
        ($0, $1, $2) => {
          $.set_class(div_1, 1, $.clsx(styles.resize));
          $.set_attribute(div_1, "aria-controls", panelId);
          $.set_attribute(div_1, "aria-valuemin", $0);
          $.set_attribute(div_1, "aria-valuemax", $1);
          $.set_attribute(div_1, "aria-valuenow", $2);
        },
        [
          () => Math.min(160, Math.round($.get(availableHeight))),
          () => Math.round($.get(availableHeight)),
          () => Math.round($.get(measuredHeight))
        ]
      );
      $.delegated("pointerdown", div_1, startResize);
      $.delegated("pointermove", div_1, moveResize);
      $.delegated("pointerup", div_1, () => $.set(drag, void 0));
      $.event("pointercancel", div_1, () => $.set(drag, void 0));
      $.event("lostpointercapture", div_1, () => $.set(drag, void 0));
      $.delegated("keydown", div_1, resizeKey);
      $.append($$anchor2, div_1);
    };
    $.if(node_3, ($$render) => {
      if (open() && !$.get(maximized)) $$render(consequent);
    });
  }
  var node_4 = $.sibling(node_3, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var div_2 = root_3();
      var node_5 = $.child(div_2);
      Button(node_5, {
        variant: "ghost",
        size: "sm",
        class: "w-full justify-start text-caption font-medium text-foreground",
        onclick: toggle,
        "aria-expanded": false,
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text = $.text();
          $.template_effect(() => $.set_text(text, `${label() ?? ""}${$.get(hasRequests) ? ` \xB7 ${$.get(entries).length}` : ""}`));
          $.append($$anchor3, text);
        },
        $$slots: { default: true }
      });
      $.reset(div_2);
      $.template_effect(() => $.set_class(div_2, 1, $.clsx(styles.collapsedToolbar)));
      $.append($$anchor2, div_2);
    };
    var consequent_4 = ($$anchor2) => {
      var fragment_3 = root_5();
      var div_3 = $.first_child(fragment_3);
      var node_6 = $.child(div_3);
      Button(node_6, {
        variant: "ghost",
        size: "sm",
        class: "text-body font-medium text-foreground",
        onclick: toggle,
        "aria-expanded": true,
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_1 = $.text();
          $.template_effect(() => $.set_text(text_1, label()));
          $.append($$anchor3, text_1);
        },
        $$slots: { default: true }
      });
      var node_7 = $.sibling(node_6);
      panelControls(node_7);
      $.reset(div_3);
      var div_4 = $.sibling(div_3, 2);
      var node_8 = $.child(div_4);
      {
        var consequent_2 = ($$anchor3) => {
          var div_5 = root_4();
          var node_9 = $.child(div_5);
          $.snippet(node_9, () => $$props.contextToolbar, () => ({ value: "content" }));
          $.reset(div_5);
          $.template_effect(() => $.set_class(div_5, 1, $.clsx(styles.contextToolbar)));
          $.append($$anchor3, div_5);
        };
        var d = $.derived(() => $$props.contextToolbar && (!$$props.toolbarContexts || $$props.toolbarContexts.includes("content")));
        $.if(node_8, ($$render) => {
          if ($.get(d)) $$render(consequent_2);
        });
      }
      var div_6 = $.sibling(node_8, 2);
      var node_10 = $.child(div_6);
      {
        var consequent_3 = ($$anchor3) => {
          var fragment_5 = $.comment();
          var node_11 = $.first_child(fragment_5);
          $.snippet(node_11, () => $$props.contextContent, () => ({ value: "content" }));
          $.append($$anchor3, fragment_5);
        };
        var alternate = ($$anchor3) => {
          var fragment_6 = $.comment();
          var node_12 = $.first_child(fragment_6);
          $.snippet(node_12, () => $$props.children ?? $.noop);
          $.append($$anchor3, fragment_6);
        };
        $.if(node_10, ($$render) => {
          if ($$props.contextContent) $$render(consequent_3);
          else $$render(alternate, -1);
        });
      }
      $.reset(div_6);
      $.reset(div_4);
      $.template_effect(() => {
        $.set_class(div_3, 1, $.clsx(styles.toolbar));
        $.set_class(div_6, 1, $.clsx(styles.customBody));
      });
      $.append($$anchor2, fragment_3);
    };
    var alternate_3 = ($$anchor2) => {
      {
        const leading = ($$anchor3) => {
          Button($$anchor3, {
            variant: "ghost",
            size: "sm",
            class: "self-center text-body font-medium text-foreground",
            onclick: toggle,
            "aria-expanded": true,
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_2 = $.text();
              $.template_effect(() => $.set_text(text_2, `${label() ?? ""}${$.get(hasRequests) ? ` \xB7 ${$.get(entries).length}` : ""}`));
              $.append($$anchor4, text_2);
            },
            $$slots: { default: true }
          });
        };
        const actions = ($$anchor3) => {
          panelControls($$anchor3);
        };
        const children = ($$anchor3, $$arg0) => {
          let activeContext = () => ($$arg0?.()).value;
          var fragment_11 = root_6();
          var node_13 = $.first_child(fragment_11);
          {
            var consequent_5 = ($$anchor4) => {
              var div_7 = root_4();
              var node_14 = $.child(div_7);
              $.snippet(node_14, () => $$props.contextToolbar, () => ({ value: activeContext() }));
              $.reset(div_7);
              $.template_effect(() => $.set_class(div_7, 1, $.clsx(styles.contextToolbar)));
              $.append($$anchor4, div_7);
            };
            var d_1 = $.derived(() => $$props.contextToolbar && (!$$props.toolbarContexts || $$props.toolbarContexts.includes(activeContext())));
            $.if(node_13, ($$render) => {
              if ($.get(d_1)) $$render(consequent_5);
            });
          }
          var node_15 = $.sibling(node_13, 2);
          {
            var consequent_7 = ($$anchor4) => {
              var div_8 = root_4();
              var node_16 = $.child(div_8);
              {
                var consequent_6 = ($$anchor5) => {
                  DeveloperRequestInspector($$anchor5, {
                    get requests() {
                      return $.get(entries);
                    },
                    get onrequestschange() {
                      return $$props.onrequestschange;
                    },
                    get requestActions() {
                      return $$props.requestActions;
                    },
                    children: ($$anchor6, $$slotProps) => {
                      var fragment_13 = $.comment();
                      var node_17 = $.first_child(fragment_13);
                      $.snippet(node_17, () => $$props.children);
                      $.append($$anchor6, fragment_13);
                    },
                    $$slots: { default: true }
                  });
                };
                var alternate_1 = ($$anchor5) => {
                  DeveloperRequestInspector($$anchor5, {
                    get requests() {
                      return $.get(entries);
                    },
                    get onrequestschange() {
                      return $$props.onrequestschange;
                    },
                    get requestActions() {
                      return $$props.requestActions;
                    }
                  });
                };
                $.if(node_16, ($$render) => {
                  if ($$props.children) $$render(consequent_6);
                  else $$render(alternate_1, -1);
                });
              }
              $.reset(div_8);
              $.template_effect(() => $.set_class(div_8, 1, $.clsx(styles.customBody)));
              $.append($$anchor4, div_8);
            };
            var alternate_2 = ($$anchor4) => {
              var div_9 = root_4();
              var node_18 = $.child(div_9);
              {
                var consequent_8 = ($$anchor5) => {
                  var fragment_15 = $.comment();
                  var node_19 = $.first_child(fragment_15);
                  $.snippet(node_19, () => $$props.contextContent, () => ({ value: activeContext() }));
                  $.append($$anchor5, fragment_15);
                };
                var consequent_9 = ($$anchor5) => {
                  var fragment_16 = $.comment();
                  var node_20 = $.first_child(fragment_16);
                  $.snippet(node_20, () => $$props.children ?? $.noop);
                  $.append($$anchor5, fragment_16);
                };
                $.if(node_18, ($$render) => {
                  if ($$props.contextContent) $$render(consequent_8);
                  else if (!$.get(hasRequests)) $$render(consequent_9, 1);
                });
              }
              $.reset(div_9);
              $.template_effect(() => $.set_class(div_9, 1, $.clsx(styles.customBody)));
              $.append($$anchor4, div_9);
            };
            $.if(node_15, ($$render) => {
              if ($.get(hasRequests) && activeContext() === "requests") $$render(consequent_7);
              else $$render(alternate_2, -1);
            });
          }
          $.append($$anchor3, fragment_11);
        };
        Tabs($$anchor2, {
          label: "Developer contexts",
          get items() {
            return $.get(contextItems);
          },
          triggerClass: "text-caption",
          get value() {
            return $.get(context);
          },
          onvaluechange: (value) => $.set(context, value, true),
          get class() {
            return styles.contexts;
          },
          listClass: "order-last basis-full self-end [&>button]:shrink-0 @lg:order-none @lg:basis-auto",
          get contentClass() {
            return styles.contextBody;
          },
          leading,
          actions,
          children,
          $$slots: { leading: true, actions: true, default: true }
        });
      }
    };
    $.if(node_4, ($$render) => {
      if (!open()) $$render(consequent_1);
      else if ($.get(contextItems).length === 0) $$render(consequent_4, 1);
      else $$render(alternate_3, -1);
    });
  }
  $.reset(section);
  $.bind_this(section, ($$value) => $.set(root, $$value), () => $.get(root));
  $.template_effect(() => {
    $.set_attribute(section, "id", panelId);
    $.set_attribute(section, "aria-label", label());
    $.set_attribute(section, "data-maximized", $.get(maximized) && open());
    $.set_class(section, 1, `${styles.root} ${desktopOnly() ? "hidden md:flex" : ""} ${contained() ? "absolute max-h-full" : "fixed max-h-[100dvh]"} ${open() ? $.get(maximized) ? styles.maximized : styles.expanded : ""} ${className()}`);
    styles_1 = $.set_style(section, "", styles_1, {
      height: !open() || $.get(resizedHeight) === void 0 || $.get(maximized) ? void 0 : `${$.get(resizedHeight)}px`
    });
  });
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["pointerdown", "pointermove", "pointerup", "keydown"]);
export {
  DeveloperPanel as default
};
