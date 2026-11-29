import * as $ from "svelte/internal/server";
import { Navbar } from "@reddb-io/design-system/base";
import { navigationItems } from "./navigation.behavior.js";
import { storeNavigation } from "./store-navigation.variants.js";
function StoreNavigation($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      label,
      items,
      currentId,
      collapse = "responsive",
      announcement,
      brand,
      actions,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const links = $.derived(() => navigationItems(items, currentId).map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      current: item.current,
      disabled: item.disabled,
      onselect: item.onselect
    })));
    const styles = $.derived(storeNavigation);
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-store-navigation": "",
      class: $.clsx(styles().root({ class: className }))
    })}>`);
    if (announcement) {
      $$renderer2.push(`<!--[0--><div data-store-announcement=""${$.attr_class($.clsx(styles().announcement()))}>`);
      announcement($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    Navbar($$renderer2, {
      label,
      links: links(),
      collapse,
      brand,
      actions,
      class: styles().navbar()
    });
    $$renderer2.push(`<!----></div>`);
  });
}
export {
  StoreNavigation as default
};
