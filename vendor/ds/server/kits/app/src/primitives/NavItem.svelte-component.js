import * as $ from "svelte/internal/server";
import { quietControl } from "@reddb-io/design-system/base";
import { navItem } from "./nav-item.variants.js";
function NavItem($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      label,
      href,
      current = false,
      active,
      disabled = false,
      icon,
      trailing,
      children,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const isCurrent = $.derived(() => active !== void 0 ? active : current !== false);
    const token = $.derived(() => typeof current === "string" ? current : "page");
    const tag = $.derived(() => href !== void 0 ? "a" : "button");
    const native = $.derived(() => tag() === "a" ? {
      href: disabled ? void 0 : href,
      tabindex: disabled ? -1 : void 0
    } : { type: "button", disabled });
    $.element(
      $$renderer2,
      tag(),
      () => {
        $$renderer2.push(`${$.attributes({
          ...rest,
          ...native(),
          "data-nav-item": true,
          class: $.clsx(quietControl({
            selected: isCurrent(),
            class: navItem({ current: isCurrent(), disabled }).root({ class: className })
          })),
          "aria-current": isCurrent() ? token() : void 0,
          "aria-disabled": disabled ? "true" : void 0
        })}`);
      },
      () => {
        $$renderer2.push(`<span${$.attr_class($.clsx(navItem().label()))}>`);
        if (children) {
          $$renderer2.push("<!--[0-->");
          children($$renderer2);
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push(`<!--[-1-->${$.escape(label ?? "")}`);
        }
        $$renderer2.push(`<!--]--></span> `);
        if (icon) {
          $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(navItem().icon()))} aria-hidden="true">`);
          icon($$renderer2);
          $$renderer2.push(`<!----></span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (trailing) {
          $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(navItem().trailing()))}>`);
          trailing($$renderer2);
          $$renderer2.push(`<!----></span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      }
    );
  });
}
export {
  NavItem as default
};
