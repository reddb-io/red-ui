Field[$.FILENAME] = "kits/base/src/Field.svelte";
import * as $ from "svelte/internal/server";
import { field } from "./field.variants.js";
import { fieldAssociation } from "./core/field.js";
import Label from "./Label.svelte-component.js";
import { setFieldContext } from "./a11y.js";
function Field($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generatedId = $.props_id($$renderer2);
      const {
        label,
        help,
        error,
        required = false,
        id,
        layout = "stacked",
        class: className,
        children
      } = $$props;
      const controlId = $.derived(() => id ?? `${generatedId}-control`);
      const association = $.derived(() => fieldAssociation({ id: controlId(), help, error, required }));
      const helpId = $.derived(() => association().helpId);
      const errorId = $.derived(() => association().errorId);
      const control = $.derived(() => association().control);
      const styles = $.derived(() => field({ layout }));
      setFieldContext({
        get label() {
          return label;
        }
      });
      $$renderer2.push(`<div${$.attr_class($.clsx(styles().root({ class: className })))}${$.attr("data-field-layout", layout)}${$.attr("data-field-invalid", error ? "true" : void 0)}>`);
      $.push_element($$renderer2, "div", 55, 0);
      if (layout === "inline") {
        $$renderer2.push("<!--[0-->");
        children($$renderer2, control());
        $$renderer2.push(`<!---->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      Label($$renderer2, {
        class: styles().label(),
        for: controlId(),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(label)}`);
          if (required) {
            $$renderer3.push(`<!--[0--><span${$.attr_class($.clsx(styles().required()))} aria-hidden="true">`);
            $.push_element($$renderer3, "span", 63, 25);
            $$renderer3.push(`*</span>`);
            $.pop_element();
            $$renderer3.push(`<span class="sr-only">`);
            $.push_element($$renderer3, "span", 63, 84);
            $$renderer3.push(`(required)</span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (layout !== "inline") {
        $$renderer2.push("<!--[0-->");
        children($$renderer2, control());
        $$renderer2.push(`<!---->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (help) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles().help()))}${$.attr("id", helpId())}>`);
        $.push_element($$renderer2, "p", 69, 4);
        $$renderer2.push(`${$.escape(help)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (error) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles().error()))}${$.attr("id", errorId())} role="alert">`);
        $.push_element($$renderer2, "p", 73, 4);
        $$renderer2.push(`${$.escape(error)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    Field
  );
}
Field.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Field_default = Field;
export {
  Field_default as default
};
