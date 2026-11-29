import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { breadcrumbs } from "./breadcrumbs.variants.js";
import { breadcrumbList, jsonLdScript } from "./structured-data.js";
function Breadcrumbs($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      items,
      label = "Breadcrumbs",
      structuredData = false,
      class: className
    } = $$props;
    const styles = breadcrumbs();
    const jsonLd = $.derived(() => structuredData === false ? void 0 : jsonLdScript(breadcrumbList(items, structuredData === true ? {} : { origin: structuredData.origin })));
    $$renderer2.push(`<nav${$.attr("aria-label", label)} data-breadcrumbs=""${$.attr_class($.clsx(styles.root({ class: className })))}><ol${$.attr_class($.clsx(styles.list()))}><!--[-->`);
    const each_array = $.ensure_array_like(items);
    for (let index = 0, $$length = each_array.length; index < $$length; index++) {
      let item = each_array[index];
      $$renderer2.push(`<li${$.attr_class($.clsx(styles.item()))}>`);
      if (item.current) {
        $$renderer2.push(`<!--[0--><span aria-current="page"${$.attr_class($.clsx(styles.current()))}>${$.escape(item.label)}</span>`);
      } else if (item.href !== void 0) {
        $$renderer2.push("<!--[1-->");
        Link($$renderer2, {
          href: item.href,
          class: styles.link(),
          children: ($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(item.label)}`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push(`<!--[-1--><span>${$.escape(item.label)}</span>`);
      }
      $$renderer2.push(`<!--]--> `);
      if (index < items.length - 1) {
        $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(styles.separator()))}>/</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ol> `);
    if (jsonLd()) {
      $$renderer2.push(`<!--[0-->${$.html(jsonLd())}`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></nav>`);
  });
}
export {
  Breadcrumbs as default
};
