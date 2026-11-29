import * as $ from "svelte/internal/server";
import { sectionHeading } from "./section-heading.variants.js";
function SectionHeading($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    function headingText($$renderer3) {
      $$renderer3.push(`<div${$.attr_class($.clsx(slots().text()))}>`);
      $.element(
        $$renderer3,
        `h${level}`,
        () => {
          $$renderer3.push(`${$.attr("id", titleId)} data-section-heading-title=""${$.attr_class($.clsx(slots().title()))}`);
        },
        () => {
          $$renderer3.push(`${$.escape(title)}`);
        }
      );
      $$renderer3.push(` `);
      if (description) {
        $$renderer3.push(`<!--[0--><p data-section-heading-description=""${$.attr_class($.clsx(slots().description()))}>${$.escape(description)}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-section-heading": true,
      class: $.clsx(slots().root({ class: className }))
    })}>`);
    if (leading) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().group()))}><span aria-hidden="true"${$.attr_class($.clsx(slots().leading()))}>`);
      leading($$renderer2);
      $$renderer2.push(`<!----></span>`);
      headingText($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      headingText($$renderer2);
    }
    $$renderer2.push(`<!--]--> `);
    if (actions) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().actions()))}>`);
      actions($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  SectionHeading as default
};
