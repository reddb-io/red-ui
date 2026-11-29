import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { ratingStops } from "./core/native-controls.js";
import Fieldset from "./Fieldset.svelte-component.js";
import Label from "./Label.svelte-component.js";
import { rating } from "./rating.variants.js";
function Rating($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
          $$renderer4.push(`<div${$.attr_class($.clsx(styles.list()))} data-rating-list=""><!--[-->`);
          const each_array = $.ensure_array_like(stops());
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let stop = each_array[$$index];
            const optionId = `${idPrefix()}-${stop}`;
            Label($$renderer4, {
              class: styles.option({ class: optionClass }),
              for: optionId,
              children: ($$renderer5) => {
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
                )}/> <span${$.attr_class($.clsx(styles.mark({ class: markClass })))} data-rating-mark="" aria-hidden="true">${$.escape(stop <= selected() ? "\u2605" : "\u2606")}</span> <span class="sr-only">${$.escape(stop)} of ${$.escape(stops().length)}</span>`);
              },
              $$slots: { default: true }
            });
          }
          $$renderer4.push(`<!--]--></div> <output${$.attr_class($.clsx(styles.output({ class: outputClass })))} aria-live="polite">${$.escape(untrack(() => `${selected()} of ${stops().length}`))}</output>`);
        };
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
  });
}
export {
  Rating as default
};
