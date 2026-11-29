import * as $ from "svelte/internal/server";
import { onMount, untrack } from "svelte";
import Field from "./Field.svelte-component.js";
import SearchSelect from "./SearchSelect.svelte-component.js";
import { input as inputStyle } from "./input.variants.js";
import { phoneInput } from "./phone-input.variants.js";
import {
  phoneCountries,
  phoneCountryName,
  phoneFlag,
  phoneOptions,
  phoneProblem,
  phoneState
} from "./core/phone-input.js";
function PhoneInput($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const uid = $.props_id($$renderer2);
    let {
      label,
      value = void 0,
      defaultValue = "",
      defaultCountry = "US",
      countries,
      locale = "en",
      name,
      form,
      id,
      help,
      error,
      required = false,
      disabled = false,
      presentation = "input",
      sourceLabel,
      emptyLabel = "No phone number",
      placeholder,
      autoComplete = "tel-national",
      countryLabel = "Country",
      searchPlaceholder = "Search countries",
      emptyText = "No matching countries",
      requiredMessage = "Enter a phone number.",
      invalidMessage = "Enter a complete phone number for an allowed country.",
      controlSize = "md",
      class: className,
      onvaluechange,
      oncountrychange
    } = $$props;
    const initial = untrack(() => phoneState(value ?? defaultValue, phoneCountries(countries).includes(defaultCountry) ? defaultCountry : phoneCountries(countries)[0]));
    let localized = false;
    onMount(() => {
      localized = true;
    });
    let local = initial.value;
    let draft = initial;
    let invalid = false;
    let element = void 0;
    let hidden = void 0;
    let editing;
    const allowed = $.derived(() => phoneCountries(countries));
    const currentValue = $.derived(() => value ?? local);
    const current = $.derived(() => currentValue() === draft.value ? draft : phoneState(currentValue(), draft.country));
    const options = $.derived(() => phoneOptions(allowed(), current().country, locale, localized));
    const problem = $.derived(() => phoneProblem(current(), allowed(), required, requiredMessage, invalidMessage));
    const fieldError = $.derived(() => error || (invalid ? problem() : void 0));
    const slots = phoneInput();
    function change(next, previous = current()) {
      draft = next;
      if (next.value !== previous.value) {
        local = next.value;
        value = next.value;
        onvaluechange?.(next.value);
      }
      if (next.country !== previous.country) oncountrychange?.(next.country);
    }
    function countryChange(country) {
      if (!allowed().includes(country) || element?.matches(":disabled")) return;
      change(phoneState(current().display, country));
      element?.focus();
    }
    $$renderer2.push(`<div data-phone-input=""${$.attr("data-presentation", presentation)}${$.attr_class($.clsx(slots.root({ class: className })))}><input type="hidden"${$.attr("name", name)}${$.attr("form", form)}${$.attr("value", current().value)}${$.attr("disabled", disabled, true)}/> `);
    if (presentation === "text") {
      $$renderer2.push(`<!--[0--><div role="group"${$.attr("aria-labelledby", `${uid}-label`)}${$.attr_class($.clsx(slots.read()))}><span${$.attr("id", `${uid}-label`)}${$.attr_class($.clsx(slots.label()))}>${$.escape(label)}</span> <span data-phone-value=""${$.attr_class($.clsx(slots.value()))}>`);
      if (current().value) {
        $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(slots.flag()))}>${$.escape(phoneFlag(current().country))}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <span${$.attr_class($.clsx(slots.number()))}>${$.escape(current().international || emptyLabel)}</span></span> `);
      if (sourceLabel) {
        $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots.help()))}>${$.escape(sourceLabel)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (help) {
        $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(slots.help()))}>${$.escape(help)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (error) {
        $$renderer2.push(`<!--[0--><span role="alert"${$.attr_class($.clsx(slots.error()))}>${$.escape(error)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      {
        let children = function($$renderer3, control) {
          $$renderer3.push(`<div${$.attr_class($.clsx(slots.row()))}>`);
          SearchSelect($$renderer3, {
            label: `${countryLabel}: ${localized ? phoneCountryName(current().country, locale) : current().country}`,
            options: options(),
            value: current().country,
            onvaluechange: countryChange,
            clearable: false,
            disabled,
            controlSize,
            searchPlaceholder,
            emptyText,
            class: slots.country(),
            contentClass: slots.popup()
          });
          $$renderer3.push(`<!----> <input${$.attributes(
            {
              ...control,
              type: "tel",
              inputmode: "tel",
              autocomplete: autoComplete,
              form,
              disabled,
              placeholder,
              value: initial.display,
              class: $.clsx(inputStyle({ size: controlSize, class: slots.input() }))
            },
            void 0,
            void 0,
            void 0,
            4
          )}/></div>`);
        };
        Field($$renderer2, {
          label,
          help,
          error: fieldError(),
          required,
          id,
          children,
          $$slots: { default: true }
        });
      }
    }
    $$renderer2.push(`<!--]--></div>`);
    $.bind_props($$props, { value });
  });
}
export {
  PhoneInput as default
};
