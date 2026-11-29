Kbd[$.FILENAME] = "kits/base/src/Kbd.svelte";
import * as $ from "svelte/internal/server";
import { kbd, kbdChord } from "./kbd.variants.js";
function Kbd($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        keys = [],
        separator = "+",
        size = "md",
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const chord = kbdChord();
      if (children) {
        $$renderer2.push(`<!--[0--><kbd${$.attributes({
          ...rest,
          "data-kbd": true,
          class: $.clsx(kbd({ size, class: className }))
        })}>`);
        $.push_element($$renderer2, "kbd", 33, 2);
        children($$renderer2);
        $$renderer2.push(`<!----></kbd>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><kbd${$.attributes({ ...rest, "data-kbd": true, class: $.clsx(chord.root()) })}>`);
        $.push_element($$renderer2, "kbd", 35, 2);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(keys);
        for (let index = 0, $$length = each_array.length; index < $$length; index++) {
          let key = each_array[index];
          if (index > 0) {
            $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(chord.separator()))}>`);
            $.push_element($$renderer2, "span", 37, 21);
            $$renderer2.push(`${$.escape(separator)}</span>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> <kbd${$.attr_class($.clsx(kbd({ size, class: className })))}>`);
          $.push_element($$renderer2, "kbd", 38, 6);
          $$renderer2.push(`${$.escape(key)}</kbd>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></kbd>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]-->`);
    },
    Kbd
  );
}
Kbd.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Kbd_default = Kbd;
export {
  Kbd_default as default
};
