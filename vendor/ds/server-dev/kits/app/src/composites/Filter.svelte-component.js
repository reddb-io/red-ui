Filter[$.FILENAME] = "kits/app/src/composites/Filter.svelte";
import * as $ from "svelte/internal/server";
import { ToggleGroup } from "@reddb-io/design-system/base";
import { filter } from "./filter.variants.js";
function Filter($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        legend,
        options,
        value = "",
        name,
        disabled = false,
        class: className,
        listClass,
        optionClass,
        onvaluechange,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = filter();
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        ToggleGroup($$renderer3, $.spread_props([
          rest,
          {
            legend,
            options,
            name,
            disabled,
            "data-filter": true,
            class: styles.root({ class: className }),
            listClass: styles.list({ class: listClass }),
            optionClass,
            onvaluechange,
            get value() {
              return value;
            },
            set value($$value) {
              value = $$value;
              $$settled = false;
            }
          }
        ]));
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value });
    },
    Filter
  );
}
Filter.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Filter_default = Filter;
export {
  Filter_default as default
};
