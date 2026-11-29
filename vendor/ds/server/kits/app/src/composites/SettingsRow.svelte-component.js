import * as $ from "svelte/internal/server";
import { Label } from "@reddb-io/design-system/base";
import { settingsRowAssociation } from "../core/settings-row.js";
import { settingsRow } from "./settings-row.variants.js";
function SettingsRow($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $$renderer2.push(`<div data-settings-row=""${$.attr_class($.clsx(styles.root({ class: className })))} role="group"${$.attr("aria-labelledby", association().labelId)}><div${$.attr_class($.clsx(styles.row()))}><div${$.attr_class($.clsx(styles.copy({
      class: wide && !children ? "@sm/settings-row:col-span-2" : void 0
    })))}>`);
    if (children) {
      $$renderer2.push("<!--[0-->");
      Label($$renderer2, {
        id: association().labelId,
        for: association().control.id,
        class: styles.label(),
        children: ($$renderer3) => {
          $$renderer3.push(`<span${$.attr_class($.clsx(styles.heading()))}><span>${$.escape(label)}</span>`);
          if (hint) {
            $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.hint()))}>${$.escape(hint)}</span>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></span>`);
          if (required) {
            $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles.required()))} aria-hidden="true">*</span><span class="sr-only">(required)</span>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        },
        $$slots: { default: true }
      });
    } else {
      $$renderer2.push(`<!--[-1--><p${$.attr("id", association().labelId)}${$.attr_class($.clsx(styles.label()))}><span${$.attr_class($.clsx(styles.heading()))}><span>${$.escape(label)}</span>`);
      if (hint) {
        $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(styles.hint()))}>${$.escape(hint)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></span></p>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (description) {
      $$renderer2.push(`<!--[0--><p${$.attr("id", association().helpId)}${$.attr_class($.clsx(styles.description()))}>${$.escape(description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (error) {
      $$renderer2.push(`<!--[0--><p${$.attr("id", association().errorId)}${$.attr_class($.clsx(styles.error()))} role="alert">${$.escape(error)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (children || actions && !wide) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles.end()))}>`);
      if (children) {
        $$renderer2.push(`<!--[0--><div data-settings-row-control=""${$.attr_class($.clsx(styles.control()))}>`);
        children($$renderer2, association().control);
        $$renderer2.push(`<!----></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (actions && !wide) {
        $$renderer2.push(`<!--[0--><div data-settings-row-actions=""${$.attr_class($.clsx(styles.actions()))}>`);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (actions && wide) {
      $$renderer2.push(`<!--[0--><div data-settings-row-actions="" data-wide=""${$.attr_class($.clsx(styles.wideActions()))}>`);
      actions($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  SettingsRow as default
};
