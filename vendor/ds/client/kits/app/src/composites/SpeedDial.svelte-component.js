import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Popover } from "@reddb-io/design-system/base";
import { speedDial } from "./speed-dial.variants.js";
var root = $.from_html(`<div data-speed-dial=""><!></div>`);
function SpeedDial($$anchor, $$props) {
  $.push($$props, true);
  let actions = $.prop($$props, "actions", 19, () => []), open = $.prop($$props, "open", 15, false), disabled = $.prop($$props, "disabled", 3, false), size = $.prop($$props, "size", 3, "md"), side = $.prop($$props, "side", 3, "top"), align = $.prop($$props, "align", 3, "end"), sideOffset = $.prop($$props, "sideOffset", 3, 8), collisionPadding = $.prop($$props, "collisionPadding", 3, 8);
  const slots = $.derived(() => speedDial({ size: size() }));
  var div = root();
  var node = $.child(div);
  {
    let $0 = $.derived(() => $.get(slots).content({ class: $$props.class }));
    Popover(node, {
      get triggerLabel() {
        return $$props.triggerLabel;
      },
      get contentLabel() {
        return $$props.contentLabel;
      },
      get onopenchange() {
        return $$props.onopenchange;
      },
      get disabled() {
        return disabled();
      },
      variant: "primary",
      get size() {
        return size();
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
      get collisionPadding() {
        return collisionPadding();
      },
      get trigger() {
        return $$props.trigger;
      },
      get class() {
        return $.get($0);
      },
      get open() {
        return open();
      },
      set open($$value) {
        open($$value);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment = $.comment();
        var node_1 = $.first_child(fragment);
        $.each(node_1, 17, actions, (action) => action.id, ($$anchor3, action) => {
          {
            let $02 = $.derived(() => $.get(slots).action());
            let $1 = $.derived(() => $.get(action).href === void 0 ? () => $.get(action).onselect?.() : void 0);
            Button($$anchor3, {
              "data-speed-dial-action": true,
              get href() {
                return $.get(action).href;
              },
              get disabled() {
                return $.get(action).disabled;
              },
              variant: "ghost",
              get size() {
                return size();
              },
              get class() {
                return $.get($02);
              },
              get onclick() {
                return $.get($1);
              },
              children: ($$anchor4, $$slotProps2) => {
                $.next();
                var text = $.text();
                $.template_effect(() => $.set_text(text, $.get(action).label));
                $.append($$anchor4, text);
              },
              $$slots: { default: true }
            });
          }
        });
        $.append($$anchor2, fragment);
      },
      $$slots: { default: true }
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  SpeedDial as default
};
