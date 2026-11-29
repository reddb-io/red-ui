import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { trapScopeTab } from "./core/focus-scope.js";
import { portalAppearance } from "./portal-appearance.runes.js";
import { Popover as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { popover as popoverAppearance } from "./popover.variants.js";
var root = $.from_html(`<div><div><!></div></div>`);
var root_1 = $.from_html(`<!> <!>`, 1);
function Popover($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let open = $.prop($$props, "open", 15, false), disabled = $.prop($$props, "disabled", 3, false), variant = $.prop($$props, "variant", 3, "secondary"), size = $.prop($$props, "size", 3, "md"), side = $.prop($$props, "side", 3, "bottom"), align = $.prop($$props, "align", 3, "start"), sideOffset = $.prop($$props, "sideOffset", 3, 8), collisionPadding = $.prop($$props, "collisionPadding", 3, 8);
  const contentId = `${uid}-content`;
  let surface;
  const focusableSelector = [
    "button:not([disabled])",
    "a[href]",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  function handleOpenAutoFocus(event) {
    event.preventDefault();
    (surface.querySelector(focusableSelector) ?? surface).focus();
  }
  const portal = portalAppearance(() => open());
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
    Bits_Root($$anchor2, {
      get onOpenChange() {
        return $$props.onopenchange;
      },
      get open() {
        return open();
      },
      set open($$value) {
        open($$value);
      },
      children: ($$anchor3, $$slotProps) => {
        var fragment_1 = root_1();
        var node_1 = $.first_child(fragment_1);
        {
          const child = ($$anchor4, $$arg0) => {
            let props = () => ($$arg0?.()).props;
            Button($$anchor4, $.spread_props(props, () => portal.anchor, {
              "data-popover-trigger": true,
              get "aria-label"() {
                return $$props.triggerLabel;
              },
              get disabled() {
                return disabled();
              },
              get variant() {
                return variant();
              },
              get size() {
                return size();
              },
              get class() {
                return $$props.triggerClass;
              },
              children: ($$anchor5, $$slotProps2) => {
                var fragment_3 = $.comment();
                var node_2 = $.first_child(fragment_3);
                {
                  var consequent = ($$anchor6) => {
                    var fragment_4 = $.comment();
                    var node_3 = $.first_child(fragment_4);
                    $.snippet(node_3, () => $$props.trigger);
                    $.append($$anchor6, fragment_4);
                  };
                  var alternate = ($$anchor6) => {
                    var text = $.text();
                    $.template_effect(() => $.set_text(text, $$props.triggerLabel));
                    $.append($$anchor6, text);
                  };
                  $.if(node_2, ($$render) => {
                    if ($$props.trigger) $$render(consequent);
                    else $$render(alternate, -1);
                  });
                }
                $.append($$anchor5, fragment_3);
              },
              $$slots: { default: true }
            }));
          };
          $.component(node_1, () => Bits.Trigger, ($$anchor4, Bits_Trigger) => {
            Bits_Trigger($$anchor4, { child, $$slots: { child: true } });
          });
        }
        var node_4 = $.sibling(node_1, 2);
        $.component(node_4, () => Bits.Portal, ($$anchor4, Bits_Portal) => {
          Bits_Portal($$anchor4, {
            get to() {
              return portal.container;
            },
            children: ($$anchor5, $$slotProps2) => {
              var fragment_6 = $.comment();
              var node_5 = $.first_child(fragment_6);
              {
                const child = ($$anchor6, $$arg0) => {
                  let props = () => ($$arg0?.()).props;
                  let wrapperProps = () => ($$arg0?.()).wrapperProps;
                  var div = root();
                  $.attribute_effect(div, () => ({ ...wrapperProps(), ...portal.attributes }));
                  var div_1 = $.child(div);
                  $.attribute_effect(
                    div_1,
                    ($0) => ({
                      ...props(),
                      id: contentId,
                      "data-popover-surface": true,
                      "data-ds-focus-scope": true,
                      "data-avoid-collisions": "true",
                      "data-collision-padding": collisionPadding(),
                      role: "dialog",
                      "aria-label": $$props.contentLabel,
                      class: $0
                    }),
                    [() => popoverAppearance({ class: $$props.class })]
                  );
                  var node_6 = $.child(div_1);
                  $.snippet(node_6, () => $$props.children ?? $.noop);
                  $.reset(div_1);
                  $.bind_this(div_1, ($$value) => surface = $$value, () => surface);
                  $.attach(div_1, () => trapScopeTab);
                  $.reset(div);
                  $.append($$anchor6, div);
                };
                $.component(node_5, () => Bits.Content, ($$anchor6, Bits_Content) => {
                  Bits_Content($$anchor6, {
                    get id() {
                      return contentId;
                    },
                    get side() {
                      return side();
                    },
                    get align() {
                      return align();
                    },
                    get sideOffset() {
                      return sideOffset();
                    },
                    avoidCollisions: true,
                    get collisionPadding() {
                      return collisionPadding();
                    },
                    trapFocus: true,
                    onOpenAutoFocus: handleOpenAutoFocus,
                    child,
                    $$slots: { child: true }
                  });
                });
              }
              $.append($$anchor5, fragment_6);
            },
            $$slots: { default: true }
          });
        });
        $.append($$anchor3, fragment_1);
      },
      $$slots: { default: true }
    });
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Popover as default
};
