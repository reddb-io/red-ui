ToggleButton[$.FILENAME] = "kits/base/src/ToggleButton.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { nextPressed } from "./core/native-controls.js";
import Button from "./Button.svelte-component.js";
import { toggleButton } from "./toggle-button.variants.js";
function ToggleButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        pressed = void 0,
        defaultPressed = false,
        allowUnpress = true,
        disabled = false,
        class: className,
        children,
        onclick,
        onpressedchange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const initial = untrack(() => defaultPressed);
      let local = initial;
      const current = $.derived(() => pressed ?? local);
      function activate(event) {
        if (disabled) return;
        const next = nextPressed(current(), allowUnpress);
        if (next !== current()) {
          local = next;
          pressed = next;
          onpressedchange?.(next);
        }
        onclick?.(event);
      }
      Button($$renderer2, $.spread_props([
        rest,
        {
          disabled,
          variant: "secondary",
          class: toggleButton({ pressed: current(), class: className }),
          "aria-pressed": current(),
          "aria-label": children ? label : void 0,
          "data-state": current() ? "on" : "off",
          "data-toggle-button": true,
          onclick: activate,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            if (children) {
              $$renderer3.push("<!--[0-->");
              children($$renderer3);
              $$renderer3.push(`<!---->`);
            } else {
              $$renderer3.push(`<!--[-1-->${$.escape(label)}`);
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
      $.bind_props($$props, { pressed });
    },
    ToggleButton
  );
}
ToggleButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ToggleButton_default = ToggleButton;
export {
  ToggleButton_default as default
};
