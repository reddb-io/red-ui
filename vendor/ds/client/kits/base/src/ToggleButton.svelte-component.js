import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { nextPressed } from "./core/native-controls.js";
import Button from "./Button.svelte-component.js";
import { toggleButton } from "./toggle-button.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "pressed",
  "defaultPressed",
  "allowUnpress",
  "disabled",
  "class",
  "children",
  "onclick",
  "onpressedchange"
]);
function ToggleButton($$anchor, $$props) {
  $.push($$props, true);
  let pressed = $.prop($$props, "pressed", 15), defaultPressed = $.prop($$props, "defaultPressed", 3, false), allowUnpress = $.prop($$props, "allowUnpress", 3, true), disabled = $.prop($$props, "disabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => defaultPressed());
  let local = $.state($.proxy(initial));
  const current = $.derived(() => pressed() ?? $.get(local));
  function activate(event) {
    if (disabled()) return;
    const next = nextPressed($.get(current), allowUnpress());
    if (next !== $.get(current)) {
      $.set(local, next, true);
      pressed(next);
      $$props.onpressedchange?.(next);
    }
    $$props.onclick?.(event);
  }
  {
    let $0 = $.derived(() => toggleButton({ pressed: $.get(current), class: $$props.class }));
    let $1 = $.derived(() => $$props.children ? $$props.label : void 0);
    let $2 = $.derived(() => $.get(current) ? "on" : "off");
    Button($$anchor, $.spread_props(() => rest, {
      get disabled() {
        return disabled();
      },
      variant: "secondary",
      get class() {
        return $.get($0);
      },
      get "aria-pressed"() {
        return $.get(current);
      },
      get "aria-label"() {
        return $.get($1);
      },
      get "data-state"() {
        return $.get($2);
      },
      "data-toggle-button": true,
      onclick: activate,
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = $.comment();
        var node = $.first_child(fragment_1);
        {
          var consequent = ($$anchor3) => {
            var fragment_2 = $.comment();
            var node_1 = $.first_child(fragment_2);
            $.snippet(node_1, () => $$props.children);
            $.append($$anchor3, fragment_2);
          };
          var alternate = ($$anchor3) => {
            var text = $.text();
            $.template_effect(() => $.set_text(text, $$props.label));
            $.append($$anchor3, text);
          };
          $.if(node, ($$render) => {
            if ($$props.children) $$render(consequent);
            else $$render(alternate, -1);
          });
        }
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  ToggleButton as default
};
