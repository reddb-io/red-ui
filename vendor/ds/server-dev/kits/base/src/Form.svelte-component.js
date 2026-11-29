Form[$.FILENAME] = "kits/base/src/Form.svelte";
import * as $ from "svelte/internal/server";
import { form } from "./form.variants.js";
function Form($$renderer, $$props) {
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
      $$renderer2.push(`<form${$.attributes({ ...rest, class: $.clsx(form({ class: className })) })}>`);
      $.push_element($$renderer2, "form", 19, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></form>`);
      $.pop_element();
      $.bind_props($$props, { ref });
    },
    Form
  );
}
Form.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Form_default = Form;
export {
  Form_default as default
};
