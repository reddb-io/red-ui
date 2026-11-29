import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Collapsible as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { warnDeprecated } from "./deprecation.js";
import { sanitizeCollapsibleStyle } from "./collapsible.style.js";
import { disclosure } from "./disclosure.variants.js";
var root = $.from_html(` <span aria-hidden="true">\u2304</span>`, 1);
var root_1 = $.from_html(`<div><!></div>`);
var root_2 = $.from_html(`<!> <!>`, 1);
function Disclosure($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let open = $.prop($$props, "open", 15, false), disabled = $.prop($$props, "disabled", 3, false);
  const triggerId = `${uid}-trigger`;
  const styles = disclosure();
  function update(next) {
    open(next);
    $$props.onopenchange?.(next);
    $$props.onchange?.(next);
  }
  $.user_effect(() => {
    if ($$props.onchange) warnDeprecated("Disclosure", "onchange", "onopenchange");
  });
  var fragment = $.comment();
  var node = $.first_child(fragment);
  {
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
      Bits_Root($$anchor2, {
        get open() {
          return open();
        },
        onOpenChange: update,
        get disabled() {
          return disabled();
        },
        "data-disclosure": true,
        get class() {
          return $.get($0);
        },
        children: ($$anchor3, $$slotProps) => {
          var fragment_1 = root_2();
          var node_1 = $.first_child(fragment_1);
          {
            const child = ($$anchor4, $$arg0) => {
              let props = () => ($$arg0?.()).props;
              {
                let $02 = $.derived(() => styles.trigger({ class: $$props.triggerClass }));
                Button($$anchor4, $.spread_props(props, {
                  get id() {
                    return triggerId;
                  },
                  variant: "secondary",
                  size: "sm",
                  get class() {
                    return $.get($02);
                  },
                  children: ($$anchor5, $$slotProps2) => {
                    $.next();
                    var fragment_3 = root();
                    var text = $.first_child(fragment_3);
                    var span = $.sibling(text);
                    $.template_effect(
                      ($03) => {
                        $.set_text(text, `${$$props.label ?? ""} `);
                        $.set_class(span, 1, $03);
                      },
                      [() => $.clsx(styles.indicator())]
                    );
                    $.append($$anchor5, fragment_3);
                  },
                  $$slots: { default: true }
                }));
              }
            };
            $.component(node_1, () => Bits.Trigger, ($$anchor4, Bits_Trigger) => {
              Bits_Trigger($$anchor4, { child, $$slots: { child: true } });
            });
          }
          var node_2 = $.sibling(node_1, 2);
          {
            const child = ($$anchor4, $$arg0) => {
              let props = () => ($$arg0?.()).props;
              let contentOpen = () => ($$arg0?.()).open;
              var fragment_4 = $.comment();
              var node_3 = $.first_child(fragment_4);
              {
                var consequent = ($$anchor5) => {
                  var div = root_1();
                  $.attribute_effect(
                    div,
                    ($02, $1) => ({
                      ...props(),
                      style: $02,
                      role: "region",
                      "aria-labelledby": triggerId,
                      class: $1
                    }),
                    [
                      () => sanitizeCollapsibleStyle(props().style),
                      () => styles.content({ class: $$props.contentClass })
                    ]
                  );
                  var node_4 = $.child(div);
                  $.snippet(node_4, () => $$props.children ?? $.noop);
                  $.reset(div);
                  $.append($$anchor5, div);
                };
                $.if(node_3, ($$render) => {
                  if (contentOpen()) $$render(consequent);
                });
              }
              $.append($$anchor4, fragment_4);
            };
            $.component(node_2, () => Bits.Content, ($$anchor4, Bits_Content) => {
              Bits_Content($$anchor4, { forceMount: true, child, $$slots: { child: true } });
            });
          }
          $.append($$anchor3, fragment_1);
        },
        $$slots: { default: true }
      });
    });
  }
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Disclosure as default
};
