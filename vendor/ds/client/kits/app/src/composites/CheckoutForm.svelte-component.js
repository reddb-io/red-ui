import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Field, Fieldset, Form, Input } from "@reddb-io/design-system/base";
import { checkoutForm } from "./checkout-form.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "sections",
  "children",
  "error",
  "submitLabel",
  "actions",
  "class",
  "sectionClass",
  "actionsClass"
]);
var root = $.from_html(`<p role="alert" data-checkout-error=""> </p>`);
var root_1 = $.from_html(`<div data-checkout-actions=""><!></div>`);
var root_2 = $.from_html(`<!> <!> <!> <!>`, 1);
function CheckoutForm($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let sections = $.prop($$props, "sections", 19, () => []), rest = $.rest_props($$props, rest_excludes);
  const errorId = `${uid}-error`;
  const describedBy = $.derived(() => [
    rest["aria-describedby"],
    $$props.error ? errorId : void 0
  ].filter(Boolean).join(" ") || void 0);
  const styles = checkoutForm();
  {
    let $0 = $.derived(() => styles.root({ class: $$props.class }));
    Form($$anchor, $.spread_props(() => rest, {
      get "aria-describedby"() {
        return $.get(describedBy);
      },
      "data-checkout-form": true,
      get class() {
        return $.get($0);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment_1 = root_2();
        var node = $.first_child(fragment_1);
        {
          var consequent = ($$anchor3) => {
            var p = root();
            var text = $.only_child(p, true);
            $.template_effect(
              ($02) => {
                $.set_attribute(p, "id", errorId);
                $.set_class(p, 1, $02);
                $.set_text(text, $$props.error);
              },
              [() => $.clsx(styles.error())]
            );
            $.append($$anchor3, p);
          };
          $.if(node, ($$render) => {
            if ($$props.error) $$render(consequent);
          });
        }
        var node_1 = $.sibling(node, 2);
        $.snippet(node_1, () => $$props.children ?? $.noop);
        var node_2 = $.sibling(node_1, 2);
        $.each(node_2, 19, sections, (section, sectionIndex) => `${section.legend}-${sectionIndex}`, ($$anchor3, section, sectionIndex) => {
          {
            let $02 = $.derived(() => styles.section({ class: $$props.sectionClass }));
            Fieldset($$anchor3, {
              get legend() {
                return $.get(section).legend;
              },
              get disabled() {
                return $.get(section).disabled;
              },
              get class() {
                return $.get($02);
              },
              children: ($$anchor4, $$slotProps2) => {
                var fragment_3 = $.comment();
                var node_3 = $.first_child(fragment_3);
                $.each(node_3, 19, () => $.get(section).fields, (field, fieldIndex) => `${field.name}-${fieldIndex}`, ($$anchor5, field, fieldIndex) => {
                  {
                    const children = ($$anchor6, control = $.noop) => {
                      {
                        let $04 = $.derived(() => $.get(field).type ?? "text");
                        Input($$anchor6, $.spread_props(control, {
                          get name() {
                            return $.get(field).name;
                          },
                          get type() {
                            return $.get($04);
                          },
                          get value() {
                            return $.get(field).value;
                          },
                          get autocomplete() {
                            return $.get(field).autocomplete;
                          },
                          get inputmode() {
                            return $.get(field).inputmode;
                          },
                          get placeholder() {
                            return $.get(field).placeholder;
                          },
                          get disabled() {
                            return $.get(field).disabled;
                          }
                        }));
                      }
                    };
                    let $03 = $.derived(() => `${uid}-${$.get(sectionIndex)}-${$.get(fieldIndex)}`);
                    Field($$anchor5, {
                      get label() {
                        return $.get(field).label;
                      },
                      get help() {
                        return $.get(field).help;
                      },
                      get error() {
                        return $.get(field).error;
                      },
                      get required() {
                        return $.get(field).required;
                      },
                      get id() {
                        return $.get($03);
                      },
                      children,
                      $$slots: { default: true }
                    });
                  }
                });
                $.append($$anchor4, fragment_3);
              },
              $$slots: { default: true }
            });
          }
        });
        var node_4 = $.sibling(node_2, 2);
        {
          var consequent_3 = ($$anchor3) => {
            var div = root_1();
            var node_5 = $.child(div);
            {
              var consequent_1 = ($$anchor4) => {
                var fragment_6 = $.comment();
                var node_6 = $.first_child(fragment_6);
                $.snippet(node_6, () => $$props.actions);
                $.append($$anchor4, fragment_6);
              };
              var consequent_2 = ($$anchor4) => {
                Button($$anchor4, {
                  type: "submit",
                  variant: "primary",
                  children: ($$anchor5, $$slotProps2) => {
                    $.next();
                    var text_1 = $.text();
                    $.template_effect(() => $.set_text(text_1, $$props.submitLabel));
                    $.append($$anchor5, text_1);
                  },
                  $$slots: { default: true }
                });
              };
              $.if(node_5, ($$render) => {
                if ($$props.actions) $$render(consequent_1);
                else if ($$props.submitLabel) $$render(consequent_2, 1);
              });
            }
            $.reset(div);
            $.template_effect(($02) => $.set_class(div, 1, $02), [
              () => $.clsx(styles.actions({ class: $$props.actionsClass }))
            ]);
            $.append($$anchor3, div);
          };
          $.if(node_4, ($$render) => {
            if ($$props.actions || $$props.submitLabel) $$render(consequent_3);
          });
        }
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  CheckoutForm as default
};
