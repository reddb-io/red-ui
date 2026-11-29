Link[$.FILENAME] = "kits/base/src/Link.svelte";
import * as $ from "svelte/internal/server";
import { link } from "./link.variants.js";
function Link($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const { href, class: className, children, $$slots, $$events, ...rest } = $$props;
      $$renderer2.push(`<a${$.attributes({
        ...rest,
        href,
        "data-link": true,
        class: $.clsx(link({ class: className }))
      })}>`);
      $.push_element($$renderer2, "a", 19, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></a>`);
      $.pop_element();
    },
    Link
  );
}
Link.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Link_default = Link;
export {
  Link_default as default
};
