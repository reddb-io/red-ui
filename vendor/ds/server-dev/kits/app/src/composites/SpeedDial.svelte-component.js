SpeedDial[$.FILENAME] = "kits/app/src/composites/SpeedDial.svelte";
import * as $ from "svelte/internal/server";
import { Button, Popover } from "@reddb-io/design-system/base";
import { speedDial } from "./speed-dial.variants.js";
function SpeedDial($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        triggerLabel,
        contentLabel,
        actions = [],
        open = false,
        onopenchange,
        disabled = false,
        size = "md",
        side = "top",
        align = "end",
        sideOffset = 8,
        collisionPadding = 8,
        trigger,
        class: className
      } = $$props;
      const slots = $.derived(() => speedDial({ size }));
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<div data-speed-dial="">`);
        $.push_element($$renderer3, "div", 39, 0);
        Popover($$renderer3, {
          triggerLabel,
          contentLabel,
          onopenchange,
          disabled,
          variant: "primary",
          size,
          side,
          align,
          sideOffset,
          collisionPadding,
          trigger,
          class: slots().content({ class: className }),
          get open() {
            return open;
          },
          set open($$value) {
            open = $$value;
            $$settled = false;
          },
          children: $.prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(actions);
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let action = each_array[$$index];
              Button($$renderer4, {
                "data-speed-dial-action": true,
                href: action.href,
                disabled: action.disabled,
                variant: "ghost",
                size,
                class: slots().action(),
                onclick: action.href === void 0 ? () => action.onselect?.() : void 0,
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<!---->${$.escape(action.label)}`);
                }),
                $$slots: { default: true }
              });
            }
            $$renderer4.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { open });
    },
    SpeedDial
  );
}
SpeedDial.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SpeedDial_default = SpeedDial;
export {
  SpeedDial_default as default
};
