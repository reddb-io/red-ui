AlertDialog[$.FILENAME] = "kits/base/src/AlertDialog.svelte";
import * as $ from "svelte/internal/server";
import { createConfirmationSession } from "./core/confirmation.js";
import { alertDialog, alertDialogActions } from "./alert-dialog.variants.js";
import Button from "./Button.svelte-component.js";
import Dialog from "./Dialog.svelte-component.js";
function AlertDialog($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        confirmLabel,
        cancelLabel = "Cancel",
        onconfirm,
        open = false,
        onopenchange,
        class: className,
        $$slots,
        $$events,
        ...dialogProps
      } = $$props;
      let pending = false;
      const session = createConfirmationSession((next) => pending = next);
      function changeOpen(next) {
        session.reset();
        onopenchange?.(next);
      }
      function confirm(event, close) {
        return session.confirm(() => onconfirm?.(event), close);
      }
      function actions($$renderer3, { close }) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<div data-alert-dialog-actions=""${$.attr_class($.clsx(alertDialogActions()))}>`);
        $.push_element($$renderer3, "div", 49, 2);
        Button($$renderer3, {
          "data-alert-dialog-cancel": true,
          variant: "secondary",
          size: "sm",
          disabled: pending,
          onclick: close,
          children: $.prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<!---->${$.escape(cancelLabel)}`);
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> `);
        Button($$renderer3, {
          "data-alert-dialog-confirm": true,
          variant: "primary",
          tone: "danger",
          size: "sm",
          loading: pending,
          onclick: (event) => confirm(event, close),
          children: $.prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<!---->${$.escape(confirmLabel)}`);
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $.prevent_snippet_stringification(actions);
        Dialog($$renderer3, $.spread_props([
          dialogProps,
          {
            onopenchange: changeOpen,
            role: "alertdialog",
            "data-alert-dialog": "",
            class: alertDialog({ class: className }),
            actions,
            initialFocus: "actions",
            showClose: false,
            dismissible: false,
            get open() {
              return open;
            },
            set open($$value) {
              open = $$value;
              $$settled = false;
            }
          }
        ]));
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { open });
    },
    AlertDialog
  );
}
AlertDialog.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var AlertDialog_default = AlertDialog;
export {
  AlertDialog_default as default
};
