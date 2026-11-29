import * as $ from "svelte/internal/server";
import { fieldsetAssociation } from "./core/fieldset.js";
import { fieldset } from "./fieldset.variants.js";
function Fieldset($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    })}><legend${$.attr_class($.clsx(styles.legend({ class: legendClass })))}>${$.escape(legend)}</legend> `);
    children?.($$renderer2, control());
    $$renderer2.push(`<!----> `);
    if (help) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.help()))}${$.attr("id", helpId())}>${$.escape(help)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (error) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.error()))}${$.attr("id", errorId())} role="alert">${$.escape(error)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></fieldset>`);
    $.bind_props($$props, { ref });
  });
}
export {
  Fieldset as default
};
