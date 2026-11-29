import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Toolbar as Bits } from "bits-ui";
import { Button, Link, quietControl } from "@reddb-io/design-system/base";
import { toolbar } from "./toolbar.variants.js";
var root = $.from_html(`<div></div>`);
function Toolbar($$anchor, $$props) {
  $.push($$props, true);
  let items = $.prop($$props, "items", 19, () => []), orientation = $.prop($$props, "orientation", 3, "horizontal"), size = $.prop($$props, "size", 3, "md"), loop = $.prop($$props, "loop", 3, true);
  const slots = $.derived(() => toolbar({ orientation: orientation(), size: size() }));
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    const child = ($$anchor2, $$arg0) => {
      let props = () => ($$arg0?.()).props;
      var div = root();
      $.attribute_effect(
        div,
        ($0) => ({
          ...props(),
          "data-command-toolbar": true,
          "aria-label": $$props.label,
          "aria-orientation": orientation(),
          class: $0
        }),
        [() => $.get(slots).root({ class: $$props.class })]
      );
      $.each(div, 21, items, (item) => item.id, ($$anchor3, item) => {
        const href = $.derived(() => $.get(item).href);
        var fragment_1 = $.comment();
        var node_1 = $.first_child(fragment_1);
        {
          var consequent = ($$anchor4) => {
            var fragment_2 = $.comment();
            var node_2 = $.first_child(fragment_2);
            {
              const child2 = ($$anchor5, $$arg02) => {
                let linkProps = () => ($$arg02?.()).props;
                {
                  let $0 = $.derived(() => quietControl({
                    class: $.get(slots).item({ class: "rounded-md no-underline" })
                  }));
                  Link($$anchor5, $.spread_props(linkProps, {
                    "data-toolbar-item": true,
                    get href() {
                      return $.get(href);
                    },
                    get class() {
                      return $.get($0);
                    },
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text = $.text();
                      $.template_effect(() => $.set_text(text, $.get(item).label));
                      $.append($$anchor6, text);
                    },
                    $$slots: { default: true }
                  }));
                }
              };
              $.component(node_2, () => Bits.Link, ($$anchor5, Bits_Link) => {
                Bits_Link($$anchor5, { child: child2, $$slots: { child: true } });
              });
            }
            $.append($$anchor4, fragment_2);
          };
          var alternate = ($$anchor4) => {
            var fragment_5 = $.comment();
            var node_3 = $.first_child(fragment_5);
            {
              const child2 = ($$anchor5, $$arg02) => {
                let buttonProps = () => ($$arg02?.()).props;
                {
                  let $0 = $.derived(() => $.get(slots).item());
                  Button($$anchor5, $.spread_props(buttonProps, {
                    "data-toolbar-item": true,
                    get disabled() {
                      return $.get(item).disabled;
                    },
                    variant: "ghost",
                    get size() {
                      return size();
                    },
                    get class() {
                      return $.get($0);
                    },
                    onclick: () => $.get(item).onselect?.(),
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_1 = $.text();
                      $.template_effect(() => $.set_text(text_1, $.get(item).label));
                      $.append($$anchor6, text_1);
                    },
                    $$slots: { default: true }
                  }));
                }
              };
              $.component(node_3, () => Bits.Button, ($$anchor5, Bits_Button) => {
                Bits_Button($$anchor5, {
                  get disabled() {
                    return $.get(item).disabled;
                  },
                  child: child2,
                  $$slots: { child: true }
                });
              });
            }
            $.append($$anchor4, fragment_5);
          };
          $.if(node_1, ($$render) => {
            if ($.get(href) !== void 0 && !$.get(item).disabled) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        $.append($$anchor3, fragment_1);
      });
      $.reset(div);
      $.append($$anchor2, div);
    };
    $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
      Bits_Root($$anchor2, {
        get orientation() {
          return orientation();
        },
        get loop() {
          return loop();
        },
        child,
        $$slots: { child: true }
      });
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Toolbar as default
};
