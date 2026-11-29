CheckoutForm[$.FILENAME] = "kits/app/src/composites/CheckoutForm.svelte";
import * as $ from "svelte/internal/server";
import { Button, Field, Fieldset, Form, Input } from "@reddb-io/design-system/base";
import { checkoutForm } from "./checkout-form.variants.js";
function CheckoutForm($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        sections = [],
        children,
        error,
        submitLabel,
        actions,
        class: className,
        sectionClass,
        actionsClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const errorId = `${uid}-error`;
      const describedBy = $.derived(() => [rest["aria-describedby"], error ? errorId : void 0].filter(Boolean).join(" ") || void 0);
      const styles = checkoutForm();
      Form($$renderer2, $.spread_props([
        rest,
        {
          "aria-describedby": describedBy(),
          "data-checkout-form": true,
          class: styles.root({ class: className }),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            if (error) {
              $$renderer3.push(`<!--[0--><p${$.attr("id", errorId)} role="alert" data-checkout-error=""${$.attr_class($.clsx(styles.error()))}>`);
              $.push_element($$renderer3, "p", 46, 4);
              $$renderer3.push(`${$.escape(error)}</p>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> `);
            children?.($$renderer3);
            $$renderer3.push(`<!----> <!--[-->`);
            const each_array = $.ensure_array_like(sections);
            for (let sectionIndex = 0, $$length = each_array.length; sectionIndex < $$length; sectionIndex++) {
              let section = each_array[sectionIndex];
              Fieldset($$renderer3, {
                legend: section.legend,
                disabled: section.disabled,
                class: styles.section({ class: sectionClass }),
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!--[-->`);
                  const each_array_1 = $.ensure_array_like(section.fields);
                  for (let fieldIndex = 0, $$length2 = each_array_1.length; fieldIndex < $$length2; fieldIndex++) {
                    let field = each_array_1[fieldIndex];
                    {
                      let children2 = function($$renderer5, control) {
                        $.validate_snippet_args($$renderer5);
                        Input($$renderer5, $.spread_props([
                          control,
                          {
                            name: field.name,
                            type: field.type ?? "text",
                            value: field.value,
                            autocomplete: field.autocomplete,
                            inputmode: field.inputmode,
                            placeholder: field.placeholder,
                            disabled: field.disabled
                          }
                        ]));
                      };
                      $.prevent_snippet_stringification(children2);
                      Field($$renderer4, {
                        label: field.label,
                        help: field.help,
                        error: field.error,
                        required: field.required,
                        id: `${uid}-${sectionIndex}-${fieldIndex}`,
                        children: children2,
                        $$slots: { default: true }
                      });
                    }
                  }
                  $$renderer4.push(`<!--]-->`);
                }),
                $$slots: { default: true }
              });
            }
            $$renderer3.push(`<!--]--> `);
            if (actions || submitLabel) {
              $$renderer3.push(`<!--[0--><div data-checkout-actions=""${$.attr_class($.clsx(styles.actions({ class: actionsClass })))}>`);
              $.push_element($$renderer3, "div", 83, 4);
              if (actions) {
                $$renderer3.push("<!--[0-->");
                actions($$renderer3);
                $$renderer3.push(`<!---->`);
              } else if (submitLabel) {
                $$renderer3.push("<!--[1-->");
                Button($$renderer3, {
                  type: "submit",
                  variant: "primary",
                  children: $.prevent_snippet_stringification(($$renderer4) => {
                    $$renderer4.push(`<!---->${$.escape(submitLabel)}`);
                  }),
                  $$slots: { default: true }
                });
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]--></div>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    CheckoutForm
  );
}
CheckoutForm.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var CheckoutForm_default = CheckoutForm;
export {
  CheckoutForm_default as default
};
