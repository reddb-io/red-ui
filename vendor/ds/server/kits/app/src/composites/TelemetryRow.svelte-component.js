import * as $ from "svelte/internal/server";
import { Meter, StatusIndicator } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
function TelemetryRow($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      value,
      max = 100,
      stateLabel,
      condition,
      description,
      tone = "neutral",
      class: className
    } = $$props;
    const s = operational();
    $$renderer2.push(`<div data-telemetry-row=""${$.attr_class($.clsx(s.body({ class: className })))}><div${$.attr_class($.clsx(s.header()))}><p${$.attr_class($.clsx(s.title()))}>${$.escape(label)}</p> `);
    if (stateLabel) {
      $$renderer2.push("<!--[0-->");
      StatusIndicator($$renderer2, { label: stateLabel, tone });
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    Meter($$renderer2, {
      value,
      max,
      label,
      layout: "inline",
      labelHidden: true,
      formatValue: (n) => `${n} / ${Math.max(1, max)}`
    });
    $$renderer2.push(`<!---->`);
    if (description || condition) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(s.row()))}>`);
      if (description) {
        $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.description()))}>${$.escape(description)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
      if (condition) {
        $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.description()))}>${$.escape(condition)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  TelemetryRow as default
};
