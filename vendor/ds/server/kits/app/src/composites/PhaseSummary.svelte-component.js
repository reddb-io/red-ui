import * as $ from "svelte/internal/server";
import { StatusIndicator } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
import { validateGates, GATE_LABELS, GATE_TONES } from "../core/operational.js";
function PhaseSummary($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { label, gates, description, class: className } = $$props;
    const s = operational();
    $$renderer2.push(`<section data-phase-summary=""${$.attr("aria-label", label)}${$.attr_class($.clsx(s.body({ class: className })))}><p${$.attr_class($.clsx(s.title()))}>${$.escape(label)}</p> `);
    if (description) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>${$.escape(description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <ul${$.attr_class($.clsx(s.list()))}><!--[-->`);
    const each_array = $.ensure_array_like(validateGates(gates));
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let gate = each_array[$$index];
      $$renderer2.push(`<li${$.attr("data-gate-id", gate.id)}${$.attr("data-state", gate.state)}><div${$.attr_class($.clsx(s.row()))}><span${$.attr_class($.clsx(s.title()))}>${$.escape(gate.label)}</span>`);
      StatusIndicator($$renderer2, { label: GATE_LABELS[gate.state], tone: GATE_TONES[gate.state] });
      $$renderer2.push(`<!----></div> `);
      if (gate.description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>${$.escape(gate.description)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ul></section>`);
  });
}
export {
  PhaseSummary as default
};
