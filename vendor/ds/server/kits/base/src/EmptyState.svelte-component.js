import * as $ from "svelte/internal/server";
import { emptyState } from "./empty-state.variants.js";
function EmptyState($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      description,
      hint,
      size = "md",
      bordered = true,
      media,
      actions,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(() => emptyState({ size, bordered }));
    $$renderer2.push(`<div${$.attributes({ ...rest, class: $.clsx(slots().root({ class: className })) })}>`);
    if (media) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots().media()))} aria-hidden="true">`);
      media($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <p${$.attr_class($.clsx(slots().title()))}>${$.escape(title)}</p> `);
    if (description) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots().description()))}>${$.escape(description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (hint) {
      $$renderer2.push(`<!--[0--><code${$.attr_class($.clsx(slots().hint()))}>${$.escape(hint)}</code>`);
    } else {
      $$renderer2.push("<!--[-1-->");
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
  EmptyState as default
};
