import * as $ from "svelte/internal/server";
import { alert } from "./alert.variants.js";
import { feedbackTone, feedbackAnnouncement } from "./core/feedback.js";
function Alert($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      tone,
      feedback,
      title,
      class: className,
      children,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const resolvedTone = $.derived(() => feedbackTone(tone, feedback));
    const announcementRole = $.derived(() => feedbackAnnouncement(resolvedTone()));
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      role: announcementRole(),
      "data-tone": resolvedTone(),
      class: $.clsx(alert({ tone: resolvedTone(), class: className }))
    })}>`);
    if (title) {
      $$renderer2.push(`<!--[0--><p class="font-medium">${$.escape(title)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (children) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(title ? "mt-[var(--reddb-spatial-gap-sm)]" : void 0))}>`);
      children($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  Alert as default
};
