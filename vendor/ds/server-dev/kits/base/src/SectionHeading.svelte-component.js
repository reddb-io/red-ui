SectionHeading[$.FILENAME] = "kits/base/src/SectionHeading.svelte";
import * as $ from "svelte/internal/server";
import { sectionHeading } from "./section-heading.variants.js";
function SectionHeading($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        title,
        description,
        titleId,
        level = 2,
        size = "md",
        rule = true,
        leading,
        actions,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const slots = $.derived(() => sectionHeading({ size, rule }));
      $.prevent_snippet_stringification(headingText);
      function headingText($$renderer3) {
        $.validate_snippet_args($$renderer3);
        const $$tag = `h${level}`;
        $.validate_dynamic_element_tag(() => $$tag);
        $.validate_void_dynamic_element(() => $$tag);
        $$renderer3.push(`<div${$.attr_class($.clsx(slots().text()))}>`);
        $.push_element($$renderer3, "div", 56, 4);
        $.push_element($$renderer3, $$tag, 57, 6);
        $.element(
          $$renderer3,
          $$tag,
          () => {
            $$renderer3.push(`${$.attr("id", titleId)} data-section-heading-title=""${$.attr_class($.clsx(slots().title()))}`);
          },
          () => {
            $$renderer3.push(`${$.escape(title)}`);
          }
        );
        $.pop_element();
        $$renderer3.push(` `);
        if (description) {
          $$renderer3.push(`<!--[0--><p data-section-heading-description=""${$.attr_class($.clsx(slots().description()))}>`);
          $.push_element($$renderer3, "p", 58, 23);
          $$renderer3.push(`${$.escape(description)}</p>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-section-heading": true,
        class: $.clsx(slots().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 54, 0);
      if (leading) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().group()))}>`);
        $.push_element($$renderer2, "div", 61, 15);
        $$renderer2.push(`<span aria-hidden="true"${$.attr_class($.clsx(slots().leading()))}>`);
        $.push_element($$renderer2, "span", 61, 42);
        leading($$renderer2);
        $$renderer2.push(`<!----></span>`);
        $.pop_element();
        headingText($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
        headingText($$renderer2);
      }
      $$renderer2.push(`<!--]--> `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().actions()))}>`);
        $.push_element($$renderer2, "div", 63, 4);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    SectionHeading
  );
}
SectionHeading.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SectionHeading_default = SectionHeading;
export {
  SectionHeading_default as default
};
