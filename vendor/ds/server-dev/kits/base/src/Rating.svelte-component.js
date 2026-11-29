Rating[$.FILENAME] = "kits/base/src/Rating.svelte";
import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { ratingStops } from "./core/native-controls.js";
import Fieldset from "./Fieldset.svelte-component.js";
import Label from "./Label.svelte-component.js";
import { rating } from "./rating.variants.js";
function Rating($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generatedId = $.props_id($$renderer2);
      let {
        legend,
        name,
        value = void 0,
        defaultValue = 0,
        ref = void 0,
        onvaluechange,
        max = 5,
        required = false,
        help,
        error,
        id,
        class: className,
        optionClass,
        controlClass,
        markClass,
        outputClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = rating();
      let element = void 0;
      let readout = void 0;
      const initial = untrack(() => value ?? defaultValue);
      let local = initial;
      const selected = $.derived(() => value ?? local);
      const stops = $.derived(() => ratingStops(max));
      const idPrefix = $.derived(() => id ?? `${generatedId}-rating`);
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let children = function($$renderer4, control) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attr_class($.clsx(styles.list()))} data-rating-list="">`);
            $.push_element($$renderer4, "div", 98, 4);
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(stops());
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let stop = each_array[$$index];
              const optionId = `${idPrefix()}-${stop}`;
              Label($$renderer4, {
                class: styles.option({ class: optionClass }),
                for: optionId,
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<input${$.attributes(
                    {
                      ...control,
                      id: optionId,
                      type: "radio",
                      name,
                      value: stop,
                      defaultchecked: initial === stop,
                      checked: selected() === stop,
                      form: rest.form,
                      required,
                      class: $.clsx(styles.control({ class: controlClass }))
                    },
                    void 0,
                    void 0,
                    void 0,
                    4
                  )}/>`);
                  $.push_element($$renderer5, "input", 102, 10);
                  $.pop_element();
                  $$renderer5.push(` <span${$.attr_class($.clsx(styles.mark({ class: markClass })))} data-rating-mark="" aria-hidden="true">`);
                  $.push_element($$renderer5, "span", 115, 10);
                  $$renderer5.push(`${$.escape(stop <= selected() ? "\u2605" : "\u2606")}</span>`);
                  $.pop_element();
                  $$renderer5.push(` <span class="sr-only">`);
                  $.push_element($$renderer5, "span", 118, 10);
                  $$renderer5.push(`${$.escape(stop)} of ${$.escape(stops().length)}</span>`);
                  $.pop_element();
                }),
                $$slots: { default: true }
              });
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer4.push(` <output${$.attr_class($.clsx(styles.output({ class: outputClass })))} aria-live="polite">`);
            $.push_element($$renderer4, "output", 122, 4);
            $$renderer4.push(`${$.escape(untrack(() => `${selected()} of ${stops().length}`))}</output>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(children);
          Fieldset($$renderer3, $.spread_props([
            rest,
            {
              legend,
              help,
              error,
              class: styles.root({ class: className }),
              "data-rating": true,
              get ref() {
                return element;
              },
              set ref($$value) {
                element = $$value;
                $$settled = false;
              },
              children,
              $$slots: { default: true }
            }
          ]));
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value, ref });
    },
    Rating
  );
}
Rating.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Rating_default = Rating;
export {
  Rating_default as default
};
