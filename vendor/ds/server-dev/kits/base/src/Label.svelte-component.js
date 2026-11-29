Label[$.FILENAME] = "kits/base/src/Label.svelte";
import * as $ from "svelte/internal/server";
import { label } from "./label.variants.js";
function Label($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        ref = void 0,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      $$renderer2.push(`<label${$.attributes({ ...rest, class: $.clsx(label({ class: className })) })}>`);
      $.push_element($$renderer2, "label", 19, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></label>`);
      $.pop_element();
      $.bind_props($$props, { ref });
    },
    Label
  );
}
Label.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Label_default = Label;
export {
  Label_default as default
};
