ActionPanel[$.FILENAME] = "kits/app/src/composites/ActionPanel.svelte";
import * as $ from "svelte/internal/server";
import { Card, SectionHeading } from "@reddb-io/design-system/base";
import { actionPanel } from "./action-panel.variants.js";
function ActionPanel($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
          $.validate_snippet_args($$renderer3);
          SectionHeading($$renderer3, {
            title,
            description,
            level,
            size: "sm",
            rule: false,
            class: slots().heading()
          });
        }, footer = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          $$renderer3.push(`<div data-action-panel-actions=""${$.attr_class($.clsx(slots().actions()))}>`);
          $.push_element($$renderer3, "div", 64, 4);
          actions($$renderer3);
          $$renderer3.push(`<!----></div>`);
          $.pop_element();
        };
        $.prevent_snippet_stringification(header);
        $.prevent_snippet_stringification(footer);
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
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<div data-action-panel-content=""${$.attr_class($.clsx(slots().content()))}>`);
              $.push_element($$renderer3, "div", 61, 2);
              children?.($$renderer3);
              $$renderer3.push(`<!----></div>`);
              $.pop_element();
            }),
            $$slots: { header: true, footer: true, default: true }
          }
        ]));
      }
    },
    ActionPanel
  );
}
ActionPanel.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ActionPanel_default = ActionPanel;
export {
  ActionPanel_default as default
};
