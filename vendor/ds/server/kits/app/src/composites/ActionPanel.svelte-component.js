import * as $ from "svelte/internal/server";
import { Card, SectionHeading } from "@reddb-io/design-system/base";
import { actionPanel } from "./action-panel.variants.js";
function ActionPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const {
      title,
      description,
      level = 2,
      variant = "outline",
      padding = "md",
      actions,
      children,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const slots = $.derived(actionPanel);
    const label = $.derived(() => rest["aria-label"] ?? title);
    {
      let header = function($$renderer3) {
        SectionHeading($$renderer3, {
          title,
          description,
          level,
          size: "sm",
          rule: false,
          class: slots().heading()
        });
      }, footer = function($$renderer3) {
        $$renderer3.push(`<div data-action-panel-actions=""${$.attr_class($.clsx(slots().actions()))}>`);
        actions($$renderer3);
        $$renderer3.push(`<!----></div>`);
      };
      Card($$renderer2, $.spread_props([
        rest,
        {
          "data-action-panel": true,
          role: "region",
          "aria-label": label(),
          raised: true,
          variant,
          padding,
          class: slots().root({ class: className }),
          header,
          footer,
          children: ($$renderer3) => {
            $$renderer3.push(`<div data-action-panel-content=""${$.attr_class($.clsx(slots().content()))}>`);
            children?.($$renderer3);
            $$renderer3.push(`<!----></div>`);
          },
          $$slots: { header: true, footer: true, default: true }
        }
      ]));
    }
  });
}
export {
  ActionPanel as default
};
