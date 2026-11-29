CategoryPreview[$.FILENAME] = "kits/app/src/composites/CategoryPreview.svelte";
import * as $ from "svelte/internal/server";
import { AspectRatio, Card, Heading, Link } from "@reddb-io/design-system/base";
import { categoryPreview } from "./category-preview.variants.js";
function CategoryPreview($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const instanceId = $.props_id($$renderer2);
      const linkId = `${instanceId}-link`;
      const {
        name,
        href,
        description,
        media,
        ratio = 4 / 3,
        headingLevel = 3,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = categoryPreview();
      Card($$renderer2, $.spread_props([
        rest,
        {
          "data-category-preview": true,
          role: "article",
          "aria-labelledby": linkId,
          variant: "plain",
          padding: "none",
          class: slots.root({ class: className }),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            AspectRatio($$renderer3, {
              ratio,
              class: slots.media(),
              children: $.prevent_snippet_stringification(($$renderer4) => {
                media($$renderer4);
                $$renderer4.push(`<!---->`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> <div data-category-preview-content=""${$.attr_class($.clsx(slots.content()))}>`);
            $.push_element($$renderer3, "div", 41, 2);
            Heading($$renderer3, {
              level: headingLevel,
              role: "heading",
              class: slots.name(),
              children: $.prevent_snippet_stringification(($$renderer4) => {
                Link($$renderer4, {
                  id: linkId,
                  href,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${$.escape(name)}`);
                  }),
                  $$slots: { default: true }
                });
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> `);
            if (description) {
              $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(slots.description()))}>`);
              $.push_element($$renderer3, "p", 43, 21);
              $$renderer3.push(`${$.escape(description)}</p>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    CategoryPreview
  );
}
CategoryPreview.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CategoryPreview_default = CategoryPreview;
export {
  CategoryPreview_default as default
};
