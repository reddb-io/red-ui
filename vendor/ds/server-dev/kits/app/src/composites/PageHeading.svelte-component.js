PageHeading[$.FILENAME] = "kits/app/src/composites/PageHeading.svelte";
import * as $ from "svelte/internal/server";
import { Heading, Stack } from "@reddb-io/design-system/base";
import { pageHeading } from "./page-heading.variants.js";
function PageHeading($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        title,
        description,
        context,
        actions,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(pageHeading);
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-page-heading": true,
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 33, 0);
      Stack($$renderer2, {
        gap: "sm",
        class: slots().identity(),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          if (context) {
            $$renderer3.push(`<!--[0--><div data-page-heading-context=""${$.attr_class($.clsx(slots().context()))}>`);
            $.push_element($$renderer3, "div", 39, 17);
            context($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          Heading($$renderer3, {
            level: 1,
            role: "title",
            class: slots().title(),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(title)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          if (description) {
            $$renderer3.push(`<!--[0--><p${$.attr_class($.clsx(slots().description()))}>`);
            $.push_element($$renderer3, "p", 41, 21);
            $$renderer3.push(`${$.escape(description)}</p>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div data-page-heading-actions=""${$.attr_class($.clsx(slots().actions()))}>`);
        $.push_element($$renderer2, "div", 44, 4);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    PageHeading
  );
}
PageHeading.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var PageHeading_default = PageHeading;
export {
  PageHeading_default as default
};
