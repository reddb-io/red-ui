Notification[$.FILENAME] = "kits/base/src/Notification.svelte";
import * as $ from "svelte/internal/server";
import Alert from "./Alert.svelte-component.js";
import Button from "./Button.svelte-component.js";
import { notification } from "./notification.variants.js";
import { feedbackTone } from "./core/feedback.js";
function Notification($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const {
        tone,
        feedback,
        title,
        children,
        dismissLabel = "Dismiss",
        ondismiss,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      let visible = true;
      const slots = $.derived(notification);
      const resolvedTone = $.derived(() => feedbackTone(tone, feedback));
      function dismiss() {
        visible = false;
        ondismiss?.();
      }
      if (visible) {
        $$renderer2.push(`<!--[0--><div${$.attributes({
          ...rest,
          "data-notification": true,
          class: $.clsx(slots().root({ class: className }))
        })}>`);
        $.push_element($$renderer2, "div", 60, 2);
        Alert($$renderer2, {
          tone: resolvedTone(),
          title,
          children,
          class: slots().announcement()
        });
        $$renderer2.push(`<!----> `);
        Button($$renderer2, {
          variant: "ghost",
          size: "sm",
          class: slots().dismiss(),
          "aria-label": dismissLabel,
          onclick: dismiss,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(dismissLabel)}`);
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    },
    Notification
  );
}
Notification.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Notification_default = Notification;
export {
  Notification_default as default
};
