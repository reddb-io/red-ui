import * as $ from "svelte/internal/server";
import { defaultHeadingRole, heading } from "./heading.variants.js";
function Heading($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
      children($$renderer2);
      $$renderer2.push(`<!----></h1>`);
    } else if (level === 2) {
      $$renderer2.push(`<!--[1--><h2${$.attributes({
        ...rest,
        "data-heading": true,
        "data-type-role": resolvedRole(),
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></h2>`);
    } else if (level === 3) {
      $$renderer2.push(`<!--[2--><h3${$.attributes({
        ...rest,
        "data-heading": true,
        "data-type-role": resolvedRole(),
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></h3>`);
    } else if (level === 4) {
      $$renderer2.push(`<!--[3--><h4${$.attributes({
        ...rest,
        "data-heading": true,
        "data-type-role": resolvedRole(),
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></h4>`);
    } else if (level === 5) {
      $$renderer2.push(`<!--[4--><h5${$.attributes({
        ...rest,
        "data-heading": true,
        "data-type-role": resolvedRole(),
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></h5>`);
    } else {
      $$renderer2.push(`<!--[-1--><h6${$.attributes({
        ...rest,
        "data-heading": true,
        "data-type-role": resolvedRole(),
        class: $.clsx(classes())
      })}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></h6>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
export {
  Heading as default
};
