InlineEdit[$.FILENAME] = "kits/base/src/InlineEdit.svelte";
import * as $ from "svelte/internal/server";
import { tick, untrack } from "svelte";
import Button from "./Button.svelte-component.js";
import Input from "./Input.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import { inlineEdit } from "./inline-edit.variants.js";
import { createInlineEditSession, inlineEditReadValue } from "./core/inline-edit.js";
function InlineEdit($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const id = $.props_id($$renderer2);
      let {
        label,
        icon,
        presentation = "text",
        editVisibility = "always",
        sourceLabel,
        savedLabel = "Saved",
        inputType = "text",
        value = void 0,
        onvaluechange,
        editing = void 0,
        defaultEditing = false,
        oneditingchange,
        validate,
        onconfirm,
        disabled = false,
        required = true,
        maxlength,
        emptyLabel = "Untitled",
        editLabel = "Edit",
        saveLabel = "Save",
        cancelLabel = "Cancel",
        requiredMessage = "Enter a value.",
        saveErrorMessage = "Could not save. Try again.",
        class: className
      } = $$props;
      const styles = $.derived(() => inlineEdit({ editVisibility, presentation, withIcon: Boolean(icon) }));
      let localEditing = untrack(() => defaultEditing);
      const active = $.derived(() => editing ?? localEditing);
      const initial = untrack(() => value);
      let draftState = { draft: initial, error: "", saving: false };
      const session = createInlineEditSession(initial, (next) => {
        draftState = next;
      });
      let input = void 0;
      let readRow = void 0;
      let previous = { active: false, value: initial };
      let restoreFocus = false;
      function setEditing(next) {
        if (!next) restoreFocus = true;
        editing = next;
        localEditing = next;
        oneditingchange?.(next);
      }
      async function save(event) {
        event.preventDefault();
        if (disabled) return;
        const result = await session.save({
          required,
          requiredMessage,
          saveErrorMessage,
          validate,
          confirm: onconfirm
        });
        if (result.status === "committed") {
          value = result.value;
          onvaluechange?.(result.value);
          setEditing(false);
        } else if (result.status === "invalid" || result.status === "failed") {
          await tick();
          input?.focus();
        }
      }
      function cancel() {
        if (!session.state.saving) {
          session.reset(value);
          setEditing(false);
        }
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<div role="group"${$.attr("aria-labelledby", `${id}-label`)}${$.attr("aria-describedby", presentation === "input" && !active() ? `${id}-status` : void 0)}${$.attr_class($.clsx(styles().root({ class: className })))} data-inline-edit=""${$.attr("data-presentation", presentation)}${$.attr("data-state", active() ? draftState.saving ? "saving" : "editing" : "saved")}>`);
        $.push_element($$renderer3, "div", 58, 0);
        $$renderer3.push(`<span${$.attr("id", `${id}-label`)}${$.attr_class($.clsx(styles().label()))}>`);
        $.push_element($$renderer3, "span", 59, 2);
        $$renderer3.push(`${$.escape(label)}</span>`);
        $.pop_element();
        $$renderer3.push(` `);
        if (active()) {
          $$renderer3.push(`<!--[0--><form${$.attr_class($.clsx(styles().row()))}${$.attr("aria-labelledby", `${id}-label`)}${$.attr("aria-busy", draftState.saving)} novalidate="">`);
          $.push_element($$renderer3, "form", 61, 4);
          $$renderer3.push(`<div${$.attr_class($.clsx(styles().field()))}>`);
          $.push_element($$renderer3, "div", 62, 6);
          if (icon) {
            $$renderer3.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(styles().inputIcon()))}>`);
            $.push_element($$renderer3, "span", 63, 18);
            Icon($$renderer3, { icon, size: "sm", color: "current", focusable: "false" });
            $$renderer3.push(`<!----></span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          Input($$renderer3, {
            type: inputType,
            controlSize: presentation === "input" ? "md" : "sm",
            value: draftState.draft,
            onvaluechange: (next) => session.change(String(next ?? "")),
            "aria-labelledby": `${id}-label`,
            "aria-invalid": draftState.error ? "true" : void 0,
            "aria-describedby": draftState.error ? `${id}-error` : void 0,
            maxlength,
            required,
            disabled: disabled || draftState.saving,
            class: styles().input(),
            onkeydown: (event) => {
              if (event.key === "Escape" && !event.isComposing && !session.state.saving) {
                event.preventDefault();
                event.stopPropagation();
                cancel();
              }
              if (event.key === "Enter" && event.isComposing) event.preventDefault();
            },
            get ref() {
              return input;
            },
            set ref($$value) {
              input = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></div>`);
          $.pop_element();
          $$renderer3.push(` `);
          Button($$renderer3, {
            type: "submit",
            size: presentation === "input" ? "md" : "sm",
            disabled: disabled || draftState.saving,
            loading: draftState.saving,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(saveLabel)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          Button($$renderer3, {
            variant: "ghost",
            size: presentation === "input" ? "md" : "sm",
            disabled: draftState.saving,
            onclick: cancel,
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(cancelLabel)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></form>`);
          $.pop_element();
          $$renderer3.push(` `);
          if (draftState.error) {
            $$renderer3.push(`<!--[0--><p${$.attr("id", `${id}-error`)} role="alert"${$.attr_class($.clsx(styles().error()))}>`);
            $.push_element($$renderer3, "p", 75, 26);
            $$renderer3.push(`${$.escape(draftState.error)}</p>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles().row()))}>`);
          $.push_element($$renderer3, "div", 77, 4);
          $$renderer3.push(`<span data-inline-edit-value=""${$.attr_class($.clsx(styles().value()))}>`);
          $.push_element($$renderer3, "span", 78, 6);
          if (icon) {
            $$renderer3.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(styles().icon()))}>`);
            $.push_element($$renderer3, "span", 79, 18);
            Icon($$renderer3, { icon, size: "sm", color: "current", focusable: "false" });
            $$renderer3.push(`<!----></span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <span${$.attr_class($.clsx(styles().readText()))}>`);
          $.push_element($$renderer3, "span", 80, 8);
          $$renderer3.push(`${$.escape(inlineEditReadValue(value, inputType, emptyLabel))}</span>`);
          $.pop_element();
          $$renderer3.push(`</span>`);
          $.pop_element();
          $$renderer3.push(` `);
          Button($$renderer3, {
            size: presentation === "input" ? "md" : "sm",
            variant: "ghost",
            class: styles().edit(),
            disabled,
            "aria-label": `${editLabel} ${label}`,
            onclick: () => setEditing(true),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(editLabel)}`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div>`);
          $.pop_element();
          $$renderer3.push(` `);
          if (presentation === "input") {
            $$renderer3.push(`<!--[0--><p${$.attr("id", `${id}-status`)} data-saved-value="" role="status"${$.attr_class($.clsx(styles().status()))}>`);
            $.push_element($$renderer3, "p", 84, 34);
            $$renderer3.push(`${$.escape(savedLabel)}${$.escape(sourceLabel ? ` \xB7 ${sourceLabel}` : "")}</p>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></div>`);
        $.pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value, editing });
    },
    InlineEdit
  );
}
InlineEdit.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var InlineEdit_default = InlineEdit;
export {
  InlineEdit_default as default
};
