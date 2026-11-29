Heading[$.FILENAME] = "kits/base/src/Heading.svelte";
import * as $ from "svelte/internal/server";
import { defaultHeadingRole, heading } from "./heading.variants.js";
function Heading($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        level = 2,
        role,
        class: className,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const resolvedRole = $.derived(() => role ?? defaultHeadingRole(level));
      const classes = $.derived(() => heading({ role: resolvedRole(), class: className }));
      if (level === 1) {
        $$renderer2.push(`<!--[0--><h1${$.attributes({
          ...rest,
          "data-heading": true,
          "data-type-role": resolvedRole(),
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "h1", 36, 17);
        children($$renderer2);
        $$renderer2.push(`<!----></h1>`);
        $.pop_element();
      } else if (level === 2) {
        $$renderer2.push(`<!--[1--><h2${$.attributes({
          ...rest,
          "data-heading": true,
          "data-type-role": resolvedRole(),
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "h2", 37, 22);
        children($$renderer2);
        $$renderer2.push(`<!----></h2>`);
        $.pop_element();
      } else if (level === 3) {
        $$renderer2.push(`<!--[2--><h3${$.attributes({
          ...rest,
          "data-heading": true,
          "data-type-role": resolvedRole(),
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "h3", 38, 22);
        children($$renderer2);
        $$renderer2.push(`<!----></h3>`);
        $.pop_element();
      } else if (level === 4) {
        $$renderer2.push(`<!--[3--><h4${$.attributes({
          ...rest,
          "data-heading": true,
          "data-type-role": resolvedRole(),
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "h4", 39, 22);
        children($$renderer2);
        $$renderer2.push(`<!----></h4>`);
        $.pop_element();
      } else if (level === 5) {
        $$renderer2.push(`<!--[4--><h5${$.attributes({
          ...rest,
          "data-heading": true,
          "data-type-role": resolvedRole(),
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "h5", 40, 22);
        children($$renderer2);
        $$renderer2.push(`<!----></h5>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><h6${$.attributes({
          ...rest,
          "data-heading": true,
          "data-type-role": resolvedRole(),
          class: $.clsx(classes())
        })}>`);
        $.push_element($$renderer2, "h6", 41, 7);
        children($$renderer2);
        $$renderer2.push(`<!----></h6>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]-->`);
    },
    Heading
  );
}
Heading.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Heading_default = Heading;
export {
  Heading_default as default
};
