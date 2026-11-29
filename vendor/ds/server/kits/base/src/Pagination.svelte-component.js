import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { pagination } from "./pagination.variants.js";
import { quietControl } from "./quiet-control.variants.js";
function Pagination($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { pages, label = "Pagination", class: className } = $$props;
    const styles = pagination();
    $$renderer2.push(`<nav${$.attr("aria-label", label)} data-pagination=""${$.attr_class($.clsx(styles.root({ class: className })))}><ul${$.attr_class($.clsx(styles.list()))}><!--[-->`);
    const each_array = $.ensure_array_like(pages);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      $$renderer2.push(`<li>`);
      Link($$renderer2, {
        href: item.href,
        "aria-label": item.current ? `Page ${item.page}, current page` : `Go to page ${item.page}`,
        "aria-current": item.current ? "page" : void 0,
        class: quietControl({ ink: "foreground", class: styles.page() }),
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(item.page)}`);
        },
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></li>`);
    }
    $$renderer2.push(`<!--]--></ul></nav>`);
  });
}
export {
  Pagination as default
};
