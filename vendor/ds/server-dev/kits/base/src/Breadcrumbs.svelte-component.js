Breadcrumbs[$.FILENAME] = "kits/base/src/Breadcrumbs.svelte";
import * as $ from "svelte/internal/server";
import Link from "./Link.svelte-component.js";
import { breadcrumbs } from "./breadcrumbs.variants.js";
import { breadcrumbList, jsonLdScript } from "./structured-data.js";
function Breadcrumbs($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        items,
        label = "Breadcrumbs",
        structuredData = false,
        class: className
      } = $$props;
      const styles = breadcrumbs();
      const jsonLd = $.derived(() => structuredData === false ? void 0 : jsonLdScript(breadcrumbList(items, structuredData === true ? {} : { origin: structuredData.origin })));
      $$renderer2.push(`<nav${$.attr("aria-label", label)} data-breadcrumbs=""${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "nav", 41, 0);
      $$renderer2.push(`<ol${$.attr_class($.clsx(styles.list()))}>`);
      $.push_element($$renderer2, "ol", 42, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(items);
      for (let index = 0, $$length = each_array.length; index < $$length; index++) {
        let item = each_array[index];
        $$renderer2.push(`<li${$.attr_class($.clsx(styles.item()))}>`);
        $.push_element($$renderer2, "li", 44, 6);
        if (item.current) {
          $$renderer2.push(`<!--[0--><span aria-current="page"${$.attr_class($.clsx(styles.current()))}>`);
          $.push_element($$renderer2, "span", 46, 10);
          $$renderer2.push(`${$.escape(item.label)}</span>`);
          $.pop_element();
        } else if (item.href !== void 0) {
          $$renderer2.push("<!--[1-->");
          Link($$renderer2, {
            href: item.href,
            class: styles.link(),
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(item.label)}`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push(`<!--[-1--><span>`);
          $.push_element($$renderer2, "span", 50, 10);
          $$renderer2.push(`${$.escape(item.label)}</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--> `);
        if (index < items.length - 1) {
          $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(styles.separator()))}>`);
          $.push_element($$renderer2, "span", 52, 38);
          $$renderer2.push(`/</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ol>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (jsonLd()) {
        $$renderer2.push(`<!--[0-->${$.html(jsonLd())}`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></nav>`);
      $.pop_element();
    },
    Breadcrumbs
  );
}
Breadcrumbs.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Breadcrumbs_default = Breadcrumbs;
export {
  Breadcrumbs_default as default
};
