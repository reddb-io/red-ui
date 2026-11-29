import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import ToggleButton from "./ToggleButton.svelte-component.js";
import { warnDeprecated } from "./deprecation.js";
import { swap, swapFace } from "./swap.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "swapped",
  "defaultSwapped",
  "off",
  "on",
  "disabled",
  "class",
  "onclick",
  "onswappedchange",
  "onchange"
]);
var root = $.from_html(`<span><!></span>`);
function Swap($$anchor, $$props) {
  $.push($$props, true);
  let swapped = $.prop($$props, "swapped", 15), defaultSwapped = $.prop($$props, "defaultSwapped", 3, false), disabled = $.prop($$props, "disabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const initial = untrack(() => defaultSwapped());
  let local = $.state($.proxy(initial));
  const current = $.derived(() => swapped() ?? $.get(local));
  function activate(event) {
    const next = $.get(current);
    $$props.onclick?.(event);
    $$props.onswappedchange?.(next);
    $$props.onchange?.(next);
  }
  $.user_effect(() => {
    if ($$props.onchange) warnDeprecated("Swap", "onchange", "onswappedchange");
  });
  {
    let $0 = $.derived(() => swap({ class: $$props.class }));
    ToggleButton($$anchor, $.spread_props(() => rest, {
      get label() {
        return $$props.label;
      },
      get disabled() {
        return disabled();
      },
      get pressed() {
        return $.get(current);
      },
      onpressedchange: (next) => {
        $.set(local, next, true);
        swapped(next);
      },
      get class() {
        return $.get($0);
      },
      "data-swap": true,
      onclick: activate,
      children: ($$anchor2, $$slotProps) => {
        var span = root();
        var node = $.child(span);
        {
          var consequent_1 = ($$anchor3) => {
            var fragment_1 = $.comment();
            var node_1 = $.first_child(fragment_1);
            {
              var consequent = ($$anchor4) => {
                var fragment_2 = $.comment();
                var node_2 = $.first_child(fragment_2);
                $.snippet(node_2, () => $$props.on);
                $.append($$anchor4, fragment_2);
              };
              var alternate = ($$anchor4) => {
                var text = $.text();
                $.template_effect(() => $.set_text(text, $$props.label));
                $.append($$anchor4, text);
              };
              $.if(node_1, ($$render) => {
                if ($$props.on) $$render(consequent);
                else $$render(alternate, -1);
              });
            }
            $.append($$anchor3, fragment_1);
          };
          var alternate_2 = ($$anchor3) => {
            var fragment_4 = $.comment();
            var node_3 = $.first_child(fragment_4);
            {
              var consequent_2 = ($$anchor4) => {
                var fragment_5 = $.comment();
                var node_4 = $.first_child(fragment_5);
                $.snippet(node_4, () => $$props.off);
                $.append($$anchor4, fragment_5);
              };
              var alternate_1 = ($$anchor4) => {
                var text_1 = $.text();
                $.template_effect(() => $.set_text(text_1, $$props.label));
                $.append($$anchor4, text_1);
              };
              $.if(node_3, ($$render) => {
                if ($$props.off) $$render(consequent_2);
                else $$render(alternate_1, -1);
              });
            }
            $.append($$anchor3, fragment_4);
          };
          $.if(node, ($$render) => {
            if ($.get(current)) $$render(consequent_1);
            else $$render(alternate_2, -1);
          });
        }
        $.reset(span);
        $.template_effect(($02) => $.set_class(span, 1, $02), [() => $.clsx(swapFace())]);
        $.append($$anchor2, span);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  Swap as default
};
