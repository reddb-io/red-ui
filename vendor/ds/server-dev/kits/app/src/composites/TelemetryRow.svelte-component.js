TelemetryRow[$.FILENAME] = "kits/app/src/composites/TelemetryRow.svelte";
import * as $ from "svelte/internal/server";
import { Meter, StatusIndicator } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
function TelemetryRow($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<div data-telemetry-row=""${$.attr_class($.clsx(s.body({ class: className })))}>`);
      $.push_element($$renderer2, "div", 24, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(s.header()))}>`);
      $.push_element($$renderer2, "div", 25, 2);
      $$renderer2.push(`<p${$.attr_class($.clsx(s.title()))}>`);
      $.push_element($$renderer2, "p", 26, 4);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (stateLabel) {
        $$renderer2.push("<!--[0-->");
        StatusIndicator($$renderer2, { label: stateLabel, tone });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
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
        $.push_element($$renderer2, "div", 36, 34);
        if (description) {
          $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.description()))}>`);
          $.push_element($$renderer2, "span", 37, 23);
          $$renderer2.push(`${$.escape(description)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
        if (condition) {
          $$renderer2.push(`<!--[0--><span${$.attr_class($.clsx(s.description()))}>`);
          $.push_element($$renderer2, "span", 38, 29);
          $$renderer2.push(`${$.escape(condition)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    TelemetryRow
  );
}
TelemetryRow.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TelemetryRow_default = TelemetryRow;
export {
  TelemetryRow_default as default
};
