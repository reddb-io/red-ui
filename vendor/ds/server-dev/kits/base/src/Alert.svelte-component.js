Alert[$.FILENAME] = "kits/base/src/Alert.svelte";
import * as $ from "svelte/internal/server";
import { alert } from "./alert.variants.js";
import { feedbackTone, feedbackAnnouncement } from "./core/feedback.js";
function Alert($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $.push_element($$renderer2, "div", 41, 0);
      if (title) {
        $$renderer2.push(`<!--[0--><p class="font-medium">`);
        $.push_element($$renderer2, "p", 47, 13);
        $$renderer2.push(`${$.escape(title)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (children) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(title ? "mt-[var(--reddb-spatial-gap-sm)]" : void 0))}>`);
        $.push_element($$renderer2, "div", 49, 4);
        children($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    Alert
  );
}
Alert.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Alert_default = Alert;
export {
  Alert_default as default
};
