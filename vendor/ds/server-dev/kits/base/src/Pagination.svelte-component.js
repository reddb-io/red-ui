Pagination[$.FILENAME] = "kits/base/src/Pagination.svelte";
import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { pagination } from "./pagination.variants.js";
import { quietControl } from "./quiet-control.variants.js";
function Pagination($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { pages, label = "Pagination", class: className } = $$props;
      const styles = pagination();
      $$renderer2.push(`<nav${$.attr("aria-label", label)} data-pagination=""${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "nav", 27, 0);
      $$renderer2.push(`<ul${$.attr_class($.clsx(styles.list()))}>`);
      $.push_element($$renderer2, "ul", 28, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(pages);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<li>`);
        $.push_element($$renderer2, "li", 30, 6);
        Link($$renderer2, {
          href: item.href,
          "aria-label": item.current ? `Page ${item.page}, current page` : `Go to page ${item.page}`,
          "aria-current": item.current ? "page" : void 0,
          class: quietControl({ ink: "foreground", class: styles.page() }),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(item.page)}`);
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!----></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(`</nav>`);
      $.pop_element();
    },
    Pagination
  );
}
Pagination.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Pagination_default = Pagination;
export {
  Pagination_default as default
};
