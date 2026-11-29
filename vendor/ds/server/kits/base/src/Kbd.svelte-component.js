import * as $ from "svelte/internal/server";
import { kbd, kbdChord } from "./kbd.variants.js";
function Kbd($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
      children($$renderer2);
      $$renderer2.push(`<!----></kbd>`);
    } else {
      $$renderer2.push(`<!--[-1--><kbd${$.attributes({ ...rest, "data-kbd": true, class: $.clsx(chord.root()) })}><!--[-->`);
      const each_array = $.ensure_array_like(keys);
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let key = each_array[index];
        if (index > 0) {
          $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(chord.separator()))}>${$.escape(separator)}</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <kbd${$.attr_class($.clsx(kbd({ size, class: className })))}>${$.escape(key)}</kbd>`);
      }
      $$renderer2.push(`<!--]--></kbd>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
export {
  Kbd as default
};
