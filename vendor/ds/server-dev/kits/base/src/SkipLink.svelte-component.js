SkipLink[$.FILENAME] = "kits/base/src/SkipLink.svelte";
import * as $ from "svelte/internal/server";
import { focusSkipTarget } from "./core/skip-link.js";
import { skipLink } from "./skip-link.variants.js";
function SkipLink($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        href = "#main-content",
        onclick,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const handleClick = (event) => {
        onclick?.(event);
        focusSkipTarget(event, href, event.currentTarget.ownerDocument);
      };
      $$renderer2.push(`<a${$.attributes({
        ...rest,
        href,
        "data-skip-link": true,
        class: $.clsx(skipLink({ class: className }))
      })}>`);
      $.push_element($$renderer2, "a", 31, 0);
      if (children) {
        $$renderer2.push("<!--[0-->");
        children($$renderer2);
        $$renderer2.push(`<!---->`);
      } else {
        $$renderer2.push(`<!--[-1-->Skip to main content`);
      }
      $$renderer2.push(`<!--]--></a>`);
      $.pop_element();
    },
    SkipLink
  );
}
SkipLink.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SkipLink_default = SkipLink;
export {
  SkipLink_default as default
};
