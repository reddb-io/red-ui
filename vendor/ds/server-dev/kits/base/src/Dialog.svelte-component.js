Dialog[$.FILENAME] = "kits/base/src/Dialog.svelte";
import * as $ from "svelte/internal/server";
import { button } from "./button.variants.js";
import { dialog as dialogAppearance, dialogClose } from "./dialog.variants.js";
function Dialog($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        triggerLabel,
        title,
        description,
        header,
        trigger,
        children,
        actions,
        initialFocus = "body",
        showClose = true,
        open = false,
        onopenchange,
        dismissible = true,
        size = "md",
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const titleId = `${uid}-title`;
      const descriptionId = `${uid}-description`;
      let dialog = void 0;
      let controller = void 0;
      function apply(next) {
        controller?.sync(next);
      }
      function setOpen(next) {
        const changed = open !== next;
        open = next;
        apply(next);
        if (changed) onopenchange?.(next);
      }
      function close() {
        setOpen(false);
      }
      if (
        // A caller that drives `bind:open` from outside reaches the element here;
        // the DS's own trigger, close control and keys apply it synchronously above.
        triggerLabel
      ) {
        $$renderer2.push(`<!--[0--><button type="button" data-dialog-trigger=""${$.attr("aria-label", triggerLabel)} aria-haspopup="dialog"${$.attr("aria-expanded", open)}${$.attr_class($.clsx(button({ variant: "secondary", size: "sm" })))}>`);
        $.push_element($$renderer2, "button", 92, 2);
        if (trigger) {
          $$renderer2.push("<!--[0-->");
          trigger($$renderer2);
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push(`<!--[-1-->${$.escape(triggerLabel)}`);
        }
        $$renderer2.push(`<!--]--></button>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <dialog${$.attributes({
        ...rest,
        "aria-modal": "true",
        "aria-labelledby": titleId,
        "aria-describedby": description ? descriptionId : void 0,
        class: $.clsx(dialogAppearance({
          size,
          class: [
            header ? "open:flex open:flex-col overflow-hidden" : "",
            className
          ].filter(Boolean).join(" ")
        })),
        tabindex: "-1"
      })}>`);
      $.push_element($$renderer2, "dialog", 105, 0);
      $$renderer2.push(`<h2${$.attr("id", titleId)} data-dialog-title=""${$.attr_class($.clsx([
        header ? "sr-only" : "text-heading",
        showClose && "pr-[var(--reddb-spatial-control-height-md)]"
      ]))}>`);
      $.push_element($$renderer2, "h2", 114, 2);
      $$renderer2.push(`${$.escape(title)}</h2>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (header) {
        $$renderer2.push(`<!--[0--><div data-dialog-header="" class="shrink-0">`);
        $.push_element($$renderer2, "div", 122, 14);
        header($$renderer2, { close });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (description) {
        $$renderer2.push(`<!--[0--><p${$.attr("id", descriptionId)} data-dialog-description="" class="mt-[var(--reddb-spatial-gap-sm)] text-ink-muted">`);
        $.push_element($$renderer2, "p", 124, 4);
        $$renderer2.push(`${$.escape(description)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (showClose && !header) {
        $$renderer2.push(`<!--[0--><button type="button" data-dialog-close=""${$.attr("aria-label", `Close ${title}`)}${$.attr_class($.clsx(button({ variant: "ghost", size: "sm", class: dialogClose() })))}>`);
        $.push_element($$renderer2, "button", 129, 4);
        $$renderer2.push(`<span aria-hidden="true">`);
        $.push_element($$renderer2, "span", 134, 22);
        $$renderer2.push(`\xD7</span>`);
        $.pop_element();
        $$renderer2.push(`</button>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (children) {
        $$renderer2.push(`<!--[0--><div data-dialog-body=""${$.attr_class($.clsx(header ? "min-h-0 flex-1 overflow-y-auto" : "mt-[var(--reddb-spatial-gap-lg)]"))}>`);
        $.push_element($$renderer2, "div", 138, 4);
        children($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div data-dialog-actions="">`);
        $.push_element($$renderer2, "div", 141, 4);
        actions($$renderer2, { close });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></dialog>`);
      $.pop_element();
      $.bind_props($$props, { open });
    },
    Dialog
  );
}
Dialog.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Dialog_default = Dialog;
export {
  Dialog_default as default
};
