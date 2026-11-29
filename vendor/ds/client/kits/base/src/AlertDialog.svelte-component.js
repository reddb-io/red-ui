import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { createConfirmationSession } from "./core/confirmation.js";
import { alertDialog, alertDialogActions } from "./alert-dialog.variants.js";
import Button from "./Button.svelte-component.js";
import Dialog from "./Dialog.svelte-component.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "confirmLabel",
  "cancelLabel",
  "onconfirm",
  "open",
  "onopenchange",
  "class"
]);
var root = $.from_html(`<div data-alert-dialog-actions=""><!> <!></div>`);
function AlertDialog($$anchor, $$props) {
  $.push($$props, true);
  const actions = ($$anchor2, $$arg0) => {
    let close = () => ($$arg0?.()).close;
    var div = root();
    var node = $.child(div);
    Button(node, {
      "data-alert-dialog-cancel": true,
      variant: "secondary",
      size: "sm",
      get disabled() {
        return $.get(pending);
      },
      get onclick() {
        return close();
      },
      children: ($$anchor3, $$slotProps) => {
        $.next();
        var text = $.text();
        $.template_effect(() => $.set_text(text, cancelLabel()));
        $.append($$anchor3, text);
      },
      $$slots: { default: true }
    });
    var node_1 = $.sibling(node, 2);
    Button(node_1, {
      "data-alert-dialog-confirm": true,
      variant: "primary",
      tone: "danger",
      size: "sm",
      get loading() {
        return $.get(pending);
      },
      onclick: (event) => confirm(event, close()),
      children: ($$anchor3, $$slotProps) => {
        $.next();
        var text_1 = $.text();
        $.template_effect(() => $.set_text(text_1, $$props.confirmLabel));
        $.append($$anchor3, text_1);
      },
      $$slots: { default: true }
    });
    $.reset(div);
    $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(alertDialogActions())]);
    $.append($$anchor2, div);
  };
  let cancelLabel = $.prop($$props, "cancelLabel", 3, "Cancel"), open = $.prop($$props, "open", 15, false), dialogProps = $.rest_props($$props, rest_excludes);
  let pending = $.state(false);
  const session = createConfirmationSession((next) => $.set(pending, next, true));
  $.user_effect(() => {
    open();
    session.reset();
    return () => session.reset();
  });
  function changeOpen(next) {
    session.reset();
    $$props.onopenchange?.(next);
  }
  function confirm(event, close) {
    return session.confirm(() => $$props.onconfirm?.(event), close);
  }
  {
    let $0 = $.derived(() => alertDialog({ class: $$props.class }));
    Dialog($$anchor, $.spread_props(() => dialogProps, {
      onopenchange: changeOpen,
      role: "alertdialog",
      "data-alert-dialog": "",
      get class() {
        return $.get($0);
      },
      get actions() {
        return actions;
      },
      initialFocus: "actions",
      showClose: false,
      dismissible: false,
      get open() {
        return open();
      },
      set open($$value) {
        open($$value);
      }
    }));
  }
  $.pop();
}
export {
  AlertDialog as default
};
