PhaseSummary[$.FILENAME] = "kits/app/src/composites/PhaseSummary.svelte";
import * as $ from "svelte/internal/server";
import { StatusIndicator } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
import { validateGates, GATE_LABELS, GATE_TONES } from "../core/operational.js";
function PhaseSummary($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { label, gates, description, class: className } = $$props;
      const s = operational();
      $$renderer2.push(`<section data-phase-summary=""${$.attr("aria-label", label)}${$.attr_class($.clsx(s.body({ class: className })))}>`);
      $.push_element($$renderer2, "section", 15, 0);
      $$renderer2.push(`<p${$.attr_class($.clsx(s.title()))}>`);
      $.push_element($$renderer2, "p", 20, 2);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>`);
        $.push_element($$renderer2, "p", 21, 19);
        $$renderer2.push(`${$.escape(description)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <ul${$.attr_class($.clsx(s.list()))}>`);
      $.push_element($$renderer2, "ul", 22, 2);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(validateGates(gates));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let gate = each_array[$$index];
        $$renderer2.push(`<li${$.attr("data-gate-id", gate.id)}${$.attr("data-state", gate.state)}>`);
        $.push_element($$renderer2, "li", 23, 50);
        $$renderer2.push(`<div${$.attr_class($.clsx(s.row()))}>`);
        $.push_element($$renderer2, "div", 27, 8);
        $$renderer2.push(`<span${$.attr_class($.clsx(s.title()))}>`);
        $.push_element($$renderer2, "span", 28, 10);
        $$renderer2.push(`${$.escape(gate.label)}</span>`);
        $.pop_element();
        StatusIndicator($$renderer2, { label: GATE_LABELS[gate.state], tone: GATE_TONES[gate.state] });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (gate.description) {
          $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>`);
          $.push_element($$renderer2, "p", 33, 30);
          $$renderer2.push(`${$.escape(gate.description)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      $.pop_element();
      $$renderer2.push(`</section>`);
      $.pop_element();
    },
    PhaseSummary
  );
}
PhaseSummary.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var PhaseSummary_default = PhaseSummary;
export {
  PhaseSummary_default as default
};
