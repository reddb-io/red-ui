import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { tick } from "svelte";
import { Tabs as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { warnDeprecated } from "./deprecation.js";
import { tabs } from "./tabs.variants.js";
var root_1 = $.from_html(`<div data-tabs-header=""><!><!><!></div>`);
var root_2 = $.from_html(`<!> <!>`, 1);
var root_3 = $.from_html(`<div data-tabs=""><!></div>`);
function Tabs($$anchor, $$props) {
  const ownerId = $.props_id();
  $.push($$props, true);
  const tabList = ($$anchor2) => {
    var fragment = $.comment();
    var node = $.first_child(fragment);
    {
      let $0 = $.derived(() => styles.list({
        class: `${$$props.actions || $$props.leading ? "min-w-0 flex-1 border-b-0" : ""} ${$$props.listClass ?? ""}`
      }));
      $.component(node, () => Bits.List, ($$anchor3, Bits_List) => {
        Bits_List($$anchor3, {
          get "aria-label"() {
            return $$props.label;
          },
          get class() {
            return $.get($0);
          },
          children: ($$anchor4, $$slotProps) => {
            var fragment_1 = $.comment();
            var node_1 = $.first_child(fragment_1);
            $.each(node_1, 17, () => $$props.items, (item) => item.value, ($$anchor5, item) => {
              var fragment_2 = $.comment();
              var node_2 = $.first_child(fragment_2);
              {
                const child = ($$anchor6, $$arg0) => {
                  let props = () => ($$arg0?.()).props;
                  {
                    let $02 = $.derived(() => styles.trigger({ class: $$props.triggerClass }));
                    Button($$anchor6, $.spread_props(props, {
                      variant: "ghost",
                      size: "sm",
                      get class() {
                        return $.get($02);
                      },
                      children: ($$anchor7, $$slotProps2) => {
                        $.next();
                        var text = $.text();
                        $.template_effect(() => $.set_text(text, $.get(item).label));
                        $.append($$anchor7, text);
                      },
                      $$slots: { default: true }
                    }));
                  }
                };
                $.component(node_2, () => Bits.Trigger, ($$anchor6, Bits_Trigger) => {
                  Bits_Trigger($$anchor6, {
                    get value() {
                      return $.get(item).value;
                    },
                    get disabled() {
                      return $.get(item).disabled;
                    },
                    child,
                    $$slots: { child: true }
                  });
                });
              }
              $.append($$anchor5, fragment_2);
            });
            $.append($$anchor4, fragment_1);
          },
          $$slots: { default: true }
        });
      });
    }
    $.append($$anchor2, fragment);
  };
  let value = $.prop($$props, "value", 15, ""), orientation = $.prop($$props, "orientation", 3, "horizontal"), disabled = $.prop($$props, "disabled", 3, false), followHash = $.prop($$props, "followHash", 3, false);
  const styles = tabs();
  let root = $.state(void 0);
  const selected = $.derived(() => $$props.items.some((item) => !item.disabled && item.value === value()) ? value() : $$props.items.find((item) => !item.disabled)?.value ?? "");
  function select(next) {
    if (next === $.get(selected)) return;
    value(next);
    $$props.onvaluechange?.(next);
    $$props.onchange?.(next);
  }
  $.user_effect(() => {
    if ($$props.onchange) warnDeprecated("Tabs", "onchange", "onvaluechange");
  });
  async function selectFragment() {
    if (!$.get(root) || !location.hash) return;
    const targetId = decodeURIComponent(location.hash.slice(1));
    const target = document.getElementById(targetId);
    if (!target || !$.get(root).contains(target)) return;
    const panel = [...$.get(root).querySelectorAll("[data-tabs-owner]")].filter((candidate) => candidate.dataset.tabsOwner === ownerId).find((candidate) => candidate.contains(target));
    const next = panel?.dataset.tabValue;
    if (!next || !$$props.items.some((item) => item.value === next && !item.disabled)) return;
    select(next);
    await tick();
    await new Promise((resolve) => setTimeout(resolve));
    const visibleTarget = document.getElementById(targetId);
    visibleTarget?.focus({ preventScroll: true });
    if (typeof visibleTarget?.scrollIntoView === "function") {
      visibleTarget.scrollIntoView({ block: "nearest" });
    }
  }
  $.user_effect(() => {
    if (!followHash() || !$.get(root) || typeof window === "undefined") return;
    const handleHash = () => void selectFragment();
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  });
  var div = root_3();
  var node_3 = $.child(div);
  $.component(node_3, () => Bits.Root, ($$anchor2, Bits_Root) => {
    Bits_Root($$anchor2, {
      get value() {
        return $.get(selected);
      },
      onValueChange: select,
      get orientation() {
        return orientation();
      },
      activationMode: "automatic",
      loop: true,
      get disabled() {
        return disabled();
      },
      get "aria-label"() {
        return $$props.label;
      },
      children: ($$anchor3, $$slotProps) => {
        var fragment_5 = root_2();
        var node_4 = $.first_child(fragment_5);
        {
          var consequent = ($$anchor4) => {
            var div_1 = root_1();
            var node_5 = $.child(div_1);
            $.snippet(node_5, () => $$props.leading ?? $.noop);
            var node_6 = $.sibling(node_5);
            tabList(node_6);
            var node_7 = $.sibling(node_6);
            $.snippet(node_7, () => $$props.actions ?? $.noop);
            $.reset(div_1);
            $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx(styles.bar())]);
            $.append($$anchor4, div_1);
          };
          var alternate = ($$anchor4) => {
            tabList($$anchor4);
          };
          $.if(node_4, ($$render) => {
            if ($$props.actions || $$props.leading) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        var node_8 = $.sibling(node_4, 2);
        $.each(node_8, 17, () => $$props.items, (item) => item.value, ($$anchor4, item) => {
          var fragment_7 = $.comment();
          var node_9 = $.first_child(fragment_7);
          {
            let $0 = $.derived(() => styles.content({ class: $$props.contentClass }));
            $.component(node_9, () => Bits.Content, ($$anchor5, Bits_Content) => {
              Bits_Content($$anchor5, {
                get value() {
                  return $.get(item).value;
                },
                get class() {
                  return $.get($0);
                },
                tabindex: 0,
                get "data-tabs-owner"() {
                  return ownerId;
                },
                get "data-tab-value"() {
                  return $.get(item).value;
                },
                children: ($$anchor6, $$slotProps2) => {
                  var fragment_8 = $.comment();
                  var node_10 = $.first_child(fragment_8);
                  $.snippet(node_10, () => $$props.children ?? $.noop, () => ({ value: $.get(item).value }));
                  $.append($$anchor6, fragment_8);
                },
                $$slots: { default: true }
              });
            });
          }
          $.append($$anchor4, fragment_7);
        });
        $.append($$anchor3, fragment_5);
      },
      $$slots: { default: true }
    });
  });
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(root, $$value), () => $.get(root));
  $.template_effect(
    ($0) => {
      $.set_attribute(div, "aria-label", $$props.label);
      $.set_class(div, 1, $0);
    },
    [() => $.clsx(styles.root({ class: $$props.class }))]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  Tabs as default
};
