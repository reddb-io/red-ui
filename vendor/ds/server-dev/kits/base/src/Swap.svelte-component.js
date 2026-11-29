Swap[$.FILENAME] = "kits/base/src/Swap.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import ToggleButton from "./ToggleButton.svelte-component.js";
import { swap, swapFace } from "./swap.variants.js";
function Swap($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        swapped = void 0,
        defaultSwapped = false,
        off,
        on,
        disabled = false,
        class: className,
        onclick,
        onswappedchange,
        onchange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const initial = untrack(() => defaultSwapped);
      let local = initial;
      const current = $.derived(() => swapped ?? local);
      function activate(event) {
        const next = current();
        onclick?.(event);
        onswappedchange?.(next);
        onchange?.(next);
      }
      ToggleButton($$renderer2, $.spread_props([
        rest,
        {
          label,
          disabled,
          pressed: current(),
          onpressedchange: (next) => {
            local = next;
            swapped = next;
          },
          class: swap({ class: className }),
          "data-swap": true,
          onclick: activate,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<span${$.attr_class($.clsx(swapFace()))}>`);
            $.push_element($$renderer3, "span", 78, 2);
            if (current()) {
              $$renderer3.push("<!--[0-->");
              if (on) {
                $$renderer3.push("<!--[0-->");
                on($$renderer3);
                $$renderer3.push(`<!---->`);
              } else {
                $$renderer3.push(`<!--[-1-->${$.escape(label)}`);
              }
              $$renderer3.push(`<!--]-->`);
            } else {
              $$renderer3.push("<!--[-1-->");
              if (off) {
                $$renderer3.push("<!--[0-->");
                off($$renderer3);
                $$renderer3.push(`<!---->`);
              } else {
                $$renderer3.push(`<!--[-1-->${$.escape(label)}`);
              }
              $$renderer3.push(`<!--]-->`);
            }
            $$renderer3.push(`<!--]--></span>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
      $.bind_props($$props, { swapped });
    },
    Swap
  );
}
Swap.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Swap_default = Swap;
export {
  Swap_default as default
};
