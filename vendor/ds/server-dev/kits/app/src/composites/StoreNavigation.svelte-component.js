StoreNavigation[$.FILENAME] = "kits/app/src/composites/StoreNavigation.svelte";
import * as $ from "svelte/internal/server";
import { Navbar } from "@reddb-io/design-system/base";
import { navigationItems } from "./navigation.behavior.js";
import { storeNavigation } from "./store-navigation.variants.js";
function StoreNavigation($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 48, 0);
      if (announcement) {
        $$renderer2.push(`<!--[0--><div data-store-announcement=""${$.attr_class($.clsx(styles().announcement()))}>`);
        $.push_element($$renderer2, "div", 50, 4);
        announcement($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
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
      $.pop_element();
    },
    StoreNavigation
  );
}
StoreNavigation.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var StoreNavigation_default = StoreNavigation;
export {
  StoreNavigation_default as default
};
