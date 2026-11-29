import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { onMount, untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import SearchSelect from "./SearchSelect.svelte-component.js";
import { input as inputStyle } from "./input.variants.js";
import { phoneInput } from "./phone-input.variants.js";
import {
  bindPhoneEditing,
  phoneCountries,
  phoneCountryName,
  phoneFlag,
  phoneInvalid,
  phoneOptions,
  phoneProblem,
  phoneState
} from "./core/phone-input.js";
import { afterFormReset, associatedForm } from "./core/native-controls.js";
var root = $.from_html(`<span aria-hidden="true"> </span>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<span role="alert"> </span>`);
var root_3 = $.from_html(`<div role="group"><span> </span> <span data-phone-value=""><!> <span> </span></span> <!> <!> <!></div>`);
var root_4 = $.from_html(`<div><!> <input/></div>`);
var root_5 = $.from_html(`<div data-phone-input=""><input type="hidden"/> <!></div>`);
function PhoneInput($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let value = $.prop($$props, "value", 15), defaultValue = $.prop($$props, "defaultValue", 3, ""), defaultCountry = $.prop($$props, "defaultCountry", 3, "US"), locale = $.prop($$props, "locale", 3, "en"), required = $.prop($$props, "required", 3, false), disabled = $.prop($$props, "disabled", 3, false), presentation = $.prop($$props, "presentation", 3, "input"), emptyLabel = $.prop($$props, "emptyLabel", 3, "No phone number"), autoComplete = $.prop($$props, "autoComplete", 3, "tel-national"), countryLabel = $.prop($$props, "countryLabel", 3, "Country"), searchPlaceholder = $.prop($$props, "searchPlaceholder", 3, "Search countries"), emptyText = $.prop($$props, "emptyText", 3, "No matching countries"), requiredMessage = $.prop($$props, "requiredMessage", 3, "Enter a phone number."), invalidMessage = $.prop($$props, "invalidMessage", 3, "Enter a complete phone number for an allowed country."), controlSize = $.prop($$props, "controlSize", 3, "md");
  const initial = untrack(() => phoneState(value() ?? defaultValue(), phoneCountries($$props.countries).includes(defaultCountry()) ? defaultCountry() : phoneCountries($$props.countries)[0]));
  let localized = $.state(false);
  onMount(() => {
    $.set(localized, true);
  });
  let local = $.state($.proxy(initial.value));
  let draft = $.state($.proxy(initial));
  let invalid = $.state(false);
  let element = $.state(void 0);
  let hidden = $.state(void 0);
  let editing;
  const allowed = $.derived(() => phoneCountries($$props.countries));
  const currentValue = $.derived(() => value() ?? $.get(local));
  const current = $.derived(() => $.get(currentValue) === $.get(draft).value ? $.get(draft) : phoneState($.get(currentValue), $.get(draft).country));
  const options = $.derived(() => phoneOptions($.get(allowed), $.get(current).country, locale(), $.get(localized)));
  const problem = $.derived(() => phoneProblem($.get(current), $.get(allowed), required(), requiredMessage(), invalidMessage()));
  const fieldError = $.derived(() => $$props.error || ($.get(invalid) ? $.get(problem) : void 0));
  const slots = phoneInput();
  function change(next, previous = $.get(current)) {
    $.set(draft, next, true);
    if (next.value !== previous.value) {
      $.set(local, next.value, true);
      value(next.value);
      $$props.onvaluechange?.(next.value);
    }
    if (next.country !== previous.country) $$props.oncountrychange?.(next.country);
  }
  function countryChange(country) {
    if (!$.get(allowed).includes(country) || $.get(element)?.matches(":disabled")) return;
    change(phoneState($.get(current).display, country));
    $.get(element)?.focus();
  }
  $.user_effect(() => {
    const node = $.get(element);
    if (!node) return;
    const binding = bindPhoneEditing(node, untrack(() => $.get(current)), change);
    editing = binding;
    return () => {
      binding.destroy();
      if (editing === binding) editing = void 0;
    };
  });
  $.user_effect(() => {
    editing?.sync($.get(current));
    $.get(element)?.setCustomValidity($.get(problem));
  });
  $.user_effect(() => {
    const node = $.get(hidden);
    if (!node) return;
    return afterFormReset(associatedForm(node, $$props.form), () => {
      const previous = $.get(current);
      $.set(draft, { ...initial }, true);
      $.set(local, initial.value, true);
      value(initial.value);
      $.set(invalid, false);
      $$props.onvaluechange?.(initial.value);
      if (previous.country !== initial.country) $$props.oncountrychange?.(initial.country);
    });
  });
  var div = root_5();
  var input = $.child(div);
  $.remove_input_defaults(input);
  $.bind_this(input, ($$value) => $.set(hidden, $$value), () => $.get(hidden));
  var node_1 = $.sibling(input, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var div_1 = root_3();
      var span = $.child(div_1);
      var text = $.only_child(span, true);
      var span_1 = $.sibling(span, 2);
      var node_2 = $.child(span_1);
      {
        var consequent = ($$anchor3) => {
          var span_2 = root();
          var text_1 = $.only_child(span_2, true);
          $.template_effect(
            ($0, $1) => {
              $.set_class(span_2, 1, $0);
              $.set_text(text_1, $1);
            },
            [
              () => $.clsx(slots.flag()),
              () => phoneFlag($.get(current).country)
            ]
          );
          $.append($$anchor3, span_2);
        };
        $.if(node_2, ($$render) => {
          if ($.get(current).value) $$render(consequent);
        });
      }
      var span_3 = $.sibling(node_2, 2);
      var text_2 = $.only_child(span_3, true);
      $.reset(span_1);
      var node_3 = $.sibling(span_1, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var span_4 = root_1();
          var text_3 = $.only_child(span_4, true);
          $.template_effect(
            ($0) => {
              $.set_class(span_4, 1, $0);
              $.set_text(text_3, $$props.sourceLabel);
            },
            [() => $.clsx(slots.help())]
          );
          $.append($$anchor3, span_4);
        };
        $.if(node_3, ($$render) => {
          if ($$props.sourceLabel) $$render(consequent_1);
        });
      }
      var node_4 = $.sibling(node_3, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var span_5 = root_1();
          var text_4 = $.only_child(span_5, true);
          $.template_effect(
            ($0) => {
              $.set_class(span_5, 1, $0);
              $.set_text(text_4, $$props.help);
            },
            [() => $.clsx(slots.help())]
          );
          $.append($$anchor3, span_5);
        };
        $.if(node_4, ($$render) => {
          if ($$props.help) $$render(consequent_2);
        });
      }
      var node_5 = $.sibling(node_4, 2);
      {
        var consequent_3 = ($$anchor3) => {
          var span_6 = root_2();
          var text_5 = $.only_child(span_6, true);
          $.template_effect(
            ($0) => {
              $.set_class(span_6, 1, $0);
              $.set_text(text_5, $$props.error);
            },
            [() => $.clsx(slots.error())]
          );
          $.append($$anchor3, span_6);
        };
        $.if(node_5, ($$render) => {
          if ($$props.error) $$render(consequent_3);
        });
      }
      $.reset(div_1);
      $.template_effect(
        ($0, $1, $2, $3) => {
          $.set_attribute(div_1, "aria-labelledby", `${uid}-label`);
          $.set_class(div_1, 1, $0);
          $.set_attribute(span, "id", `${uid}-label`);
          $.set_class(span, 1, $1);
          $.set_text(text, $$props.label);
          $.set_class(span_1, 1, $2);
          $.set_class(span_3, 1, $3);
          $.set_text(text_2, $.get(current).international || emptyLabel());
        },
        [
          () => $.clsx(slots.read()),
          () => $.clsx(slots.label()),
          () => $.clsx(slots.value()),
          () => $.clsx(slots.number())
        ]
      );
      $.append($$anchor2, div_1);
    };
    var alternate = ($$anchor2) => {
      {
        const children = ($$anchor3, control = $.noop) => {
          var div_2 = root_4();
          var node_6 = $.child(div_2);
          {
            let $0 = $.derived(() => `${countryLabel()}: ${$.get(localized) ? phoneCountryName($.get(current).country, locale()) : $.get(current).country}`);
            let $1 = $.derived(() => slots.country());
            let $2 = $.derived(() => slots.popup());
            SearchSelect(node_6, {
              get label() {
                return $.get($0);
              },
              get options() {
                return $.get(options);
              },
              get value() {
                return $.get(current).country;
              },
              onvaluechange: countryChange,
              clearable: false,
              get disabled() {
                return disabled();
              },
              get controlSize() {
                return controlSize();
              },
              get searchPlaceholder() {
                return searchPlaceholder();
              },
              get emptyText() {
                return emptyText();
              },
              get class() {
                return $.get($1);
              },
              get contentClass() {
                return $.get($2);
              }
            });
          }
          var input_1 = $.sibling(node_6, 2);
          var event_handler = () => {
            $.set(invalid, true);
          };
          var event_handler_1 = (event) => {
            event.preventDefault();
            $.set(invalid, true);
            phoneInvalid(event.currentTarget);
          };
          $.attribute_effect(
            input_1,
            ($0) => ({
              ...control(),
              type: "tel",
              inputmode: "tel",
              autocomplete: autoComplete(),
              form: $$props.form,
              disabled: disabled(),
              placeholder: $$props.placeholder,
              value: initial.display,
              class: $0,
              onblur: event_handler,
              oninvalid: event_handler_1
            }),
            [
              () => inputStyle({ size: controlSize(), class: slots.input() })
            ],
            void 0,
            void 0,
            void 0,
            true
          );
          $.bind_this(input_1, ($$value) => $.set(element, $$value), () => $.get(element));
          $.reset(div_2);
          $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx(slots.row())]);
          $.append($$anchor3, div_2);
        };
        Field($$anchor2, {
          get label() {
            return $$props.label;
          },
          get help() {
            return $$props.help;
          },
          get error() {
            return $.get(fieldError);
          },
          get required() {
            return required();
          },
          get id() {
            return $$props.id;
          },
          children,
          $$slots: { default: true }
        });
      }
    };
    $.if(node_1, ($$render) => {
      if (presentation() === "text") $$render(consequent_4);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_attribute(div, "data-presentation", presentation());
      $.set_class(div, 1, $0);
      $.set_attribute(input, "name", $$props.name);
      $.set_attribute(input, "form", $$props.form);
      $.set_value(input, $.get(current).value);
      input.disabled = disabled();
    },
    [() => $.clsx(slots.root({ class: $$props.class }))]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  PhoneInput as default
};
