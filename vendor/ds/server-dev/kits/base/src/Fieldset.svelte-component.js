Fieldset[$.FILENAME] = "kits/base/src/Fieldset.svelte";
import * as $ from "svelte/internal/server";
import { fieldsetAssociation } from "./core/fieldset.js";
import { fieldset } from "./fieldset.variants.js";
function Fieldset($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generatedId = $.props_id($$renderer2);
      let {
        legend,
        help,
        error,
        ref = void 0,
        class: className,
        legendClass,
        children,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = fieldset();
      const baseId = $.derived(() => rest.id ?? `${generatedId}-group`);
      const association = $.derived(() => fieldsetAssociation({ id: baseId(), help, error }));
      const helpId = $.derived(() => association().helpId);
      const errorId = $.derived(() => association().errorId);
      const control = $.derived(() => association().control);
      $$renderer2.push(`<fieldset${$.attributes({
        ...rest,
        class: $.clsx(styles.root({ class: className })),
        "data-fieldset-invalid": error ? "true" : void 0
      })}>`);
      $.push_element($$renderer2, "fieldset", 54, 0);
      $$renderer2.push(`<legend${$.attr_class($.clsx(styles.legend({ class: legendClass })))}>`);
      $.push_element($$renderer2, "legend", 60, 2);
      $$renderer2.push(`${$.escape(legend)}</legend>`);
      $.pop_element();
      $$renderer2.push(` `);
      children?.($$renderer2, control());
      $$renderer2.push(`<!----> `);
      if (help) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.help()))}${$.attr("id", helpId())}>`);
        $.push_element($$renderer2, "p", 64, 4);
        $$renderer2.push(`${$.escape(help)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (error) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.error()))}${$.attr("id", errorId())} role="alert">`);
        $.push_element($$renderer2, "p", 68, 4);
        $$renderer2.push(`${$.escape(error)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></fieldset>`);
      $.pop_element();
      $.bind_props($$props, { ref });
    },
    Fieldset
  );
}
Fieldset.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Fieldset_default = Fieldset;
export {
  Fieldset_default as default
};
