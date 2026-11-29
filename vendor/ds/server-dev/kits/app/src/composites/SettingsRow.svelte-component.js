SettingsRow[$.FILENAME] = "kits/app/src/composites/SettingsRow.svelte";
import * as $ from "svelte/internal/server";
import { Label } from "@reddb-io/design-system/base";
import { settingsRowAssociation } from "../core/settings-row.js";
import { settingsRow } from "./settings-row.variants.js";
function SettingsRow($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generated = $.props_id($$renderer2);
      let {
        label,
        hint,
        wide = false,
        description,
        error,
        required = false,
        id,
        children,
        actions,
        class: className
      } = $$props;
      const association = $.derived(() => settingsRowAssociation({
        label,
        description,
        error,
        required,
        id: id ?? `${generated}-control`
      }));
      const styles = settingsRow();
      $$renderer2.push(`<div data-settings-row=""${$.attr_class($.clsx(styles.root({ class: className })))} role="group"${$.attr("aria-labelledby", association().labelId)}>`);
      $.push_element($$renderer2, "div", 22, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(styles.row()))}>`);
      $.push_element($$renderer2, "div", 23, 2);
      $$renderer2.push(`<div${$.attr_class($.clsx(styles.copy({
        class: wide && !children ? "@sm/settings-row:col-span-2" : void 0
      })))}>`);
      $.push_element($$renderer2, "div", 24, 4);
      if (children) {
        $$renderer2.push("<!--[0-->");
        Label($$renderer2, {
          id: association().labelId,
          for: association().control.id,
          class: styles.label(),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<span${$.attr_class($.clsx(styles.heading()))}>`);
            $.push_element($$renderer3, "span", 26, 92);
            $$renderer3.push(`<span>`);
            $.push_element($$renderer3, "span", 26, 123);
            $$renderer3.push(`${$.escape(label)}</span>`);
            $.pop_element();
            if (hint) {
              $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.hint()))}>`);
              $.push_element($$renderer3, "span", 26, 153);
              $$renderer3.push(`${$.escape(hint)}</span>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></span>`);
            $.pop_element();
            if (required) {
              $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.required()))} aria-hidden="true">`);
              $.push_element($$renderer3, "span", 26, 220);
              $$renderer3.push(`*</span>`);
              $.pop_element();
              $$renderer3.push(`<span class="sr-only">`);
              $.push_element($$renderer3, "span", 26, 279);
              $$renderer3.push(`(required)</span>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push(`<!--[-1--><p${$.attr("id", association().labelId)}${$.attr_class($.clsx(styles.label()))}>`);
        $.push_element($$renderer2, "p", 28, 8);
        $$renderer2.push(`<span${$.attr_class($.clsx(styles.heading()))}>`);
        $.push_element($$renderer2, "span", 28, 59);
        $$renderer2.push(`<span>`);
        $.push_element($$renderer2, "span", 28, 90);
        $$renderer2.push(`${$.escape(label)}</span>`);
        $.pop_element();
        if (hint) {
          $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(styles.hint()))}>`);
          $.push_element($$renderer2, "span", 28, 120);
          $$renderer2.push(`${$.escape(hint)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></span>`);
        $.pop_element();
        $$renderer2.push(`</p>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--> `);
      if (description) {
        $$renderer2.push(`<!--[0--><p${$.attr("id", association().helpId)}${$.attr_class($.clsx(styles.description()))}>`);
        $.push_element($$renderer2, "p", 30, 23);
        $$renderer2.push(`${$.escape(description)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (error) {
        $$renderer2.push(`<!--[0--><p${$.attr("id", association().errorId)}${$.attr_class($.clsx(styles.error()))} role="alert">`);
        $.push_element($$renderer2, "p", 31, 17);
        $$renderer2.push(`${$.escape(error)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (children || actions && !wide) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles.end()))}>`);
        $.push_element($$renderer2, "div", 34, 6);
        if (children) {
          $$renderer2.push(`<!--[0--><div data-settings-row-control=""${$.attr_class($.clsx(styles.control()))}>`);
          $.push_element($$renderer2, "div", 35, 22);
          children($$renderer2, association().control);
          $$renderer2.push(`<!----></div>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (actions && !wide) {
          $$renderer2.push(`<!--[0--><div data-settings-row-actions=""${$.attr_class($.clsx(styles.actions()))}>`);
          $.push_element($$renderer2, "div", 36, 30);
          actions($$renderer2);
          $$renderer2.push(`<!----></div>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (actions && wide) {
        $$renderer2.push(`<!--[0--><div data-settings-row-actions="" data-wide=""${$.attr_class($.clsx(styles.wideActions()))}>`);
        $.push_element($$renderer2, "div", 40, 23);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    SettingsRow
  );
}
SettingsRow.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SettingsRow_default = SettingsRow;
export {
  SettingsRow_default as default
};
