SidebarPanel[$.FILENAME] = "kits/app/src/composites/SidebarPanel.svelte";
import * as $ from "svelte/internal/server";
import { Badge, Button, ScrollArea, StatusIndicator } from "@reddb-io/design-system/base";
import { navigationBadge, navigationMarkerLabel } from "./navigation.behavior.js";
import { sidebarPanel } from "./sidebar-panel.variants.js";
function SidebarPanel($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        title,
        badge,
        badgeLabel,
        badgeTone = "neutral",
        status,
        headingLevel = 2,
        backHref,
        backLabel = "Back",
        ondismiss,
        toolbar,
        actions,
        controls,
        children,
        footer,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = sidebarPanel();
      const $$tag = `h${headingLevel}`;
      $.validate_dynamic_element_tag(() => $$tag);
      $.validate_void_dynamic_element(() => $$tag);
      $$renderer2.push(`<section${$.attributes({
        ...rest,
        "data-sidebar-panel": true,
        "aria-label": navigationMarkerLabel({ badge, badgeLabel, status }, title),
        class: $.clsx(styles.root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "section", 29, 0);
      if (toolbar || backHref || ondismiss) {
        $$renderer2.push(`<!--[0--><div data-sidebar-panel-toolbar=""${$.attr_class($.clsx(styles.toolbar()))}>`);
        $.push_element($$renderer2, "div", 31, 4);
        if (toolbar) {
          $$renderer2.push("<!--[0-->");
          toolbar($$renderer2);
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push("<!--[-1-->");
          if (backHref) {
            $$renderer2.push("<!--[0-->");
            Button($$renderer2, {
              href: backHref,
              variant: "ghost",
              size: "sm",
              children: $.prevent_snippet_stringification(($$renderer3) => {
                $$renderer3.push(`<!---->${$.escape(backLabel)}`);
              }),
              $$slots: { default: true }
            });
          } else {
            $$renderer2.push(`<!--[-1--><span>`);
            $.push_element($$renderer2, "span", 34, 99);
            $$renderer2.push(`</span>`);
            $.pop_element();
          }
          $$renderer2.push(`<!--]--> `);
          if (ondismiss) {
            $$renderer2.push("<!--[0-->");
            Button($$renderer2, {
              variant: "ghost",
              size: "sm",
              "aria-label": `Close ${title}`,
              onclick: ondismiss,
              children: $.prevent_snippet_stringification(($$renderer3) => {
                $$renderer3.push(`<!---->Close`);
              }),
              $$slots: { default: true }
            });
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div${$.attr_class($.clsx(styles.header()))}>`);
      $.push_element($$renderer2, "div", 39, 2);
      $$renderer2.push(`<div class="flex min-w-0 flex-wrap items-center gap-[var(--reddb-spatial-gap-sm)]">`);
      $.push_element($$renderer2, "div", 40, 4);
      $.push_element($$renderer2, $$tag, 41, 6);
      $.element(
        $$renderer2,
        $$tag,
        () => {
          $$renderer2.push(` class="m-0 min-w-0 break-words text-heading"`);
        },
        () => {
          $$renderer2.push(`${$.escape(title)}`);
        }
      );
      $.pop_element();
      $$renderer2.push(` `);
      if (badge !== void 0) {
        $$renderer2.push("<!--[0-->");
        Badge($$renderer2, {
          tone: badgeTone,
          variant: "filled",
          role: "img",
          "aria-label": badgeLabel ?? `${badge} notifications`,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(navigationBadge(badge))}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (status) {
        $$renderer2.push("<!--[0-->");
        StatusIndicator($$renderer2, { label: status.label, tone: status.tone, showLabel: false });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div data-sidebar-panel-actions=""${$.attr_class($.clsx(styles.actions()))}>`);
        $.push_element($$renderer2, "div", 45, 17);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (controls) {
        $$renderer2.push(`<!--[0--><div data-sidebar-panel-controls=""${$.attr_class($.clsx(styles.controls()))}>`);
        $.push_element($$renderer2, "div", 47, 16);
        controls($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      ScrollArea($$renderer2, {
        label: `${title} items`,
        variant: "plain",
        class: styles.body(),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          children?.($$renderer3);
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (footer) {
        $$renderer2.push(`<!--[0--><div data-sidebar-panel-footer=""${$.attr_class($.clsx(styles.footer()))}>`);
        $.push_element($$renderer2, "div", 49, 14);
        footer($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    SidebarPanel
  );
}
SidebarPanel.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var SidebarPanel_default = SidebarPanel;
export {
  SidebarPanel_default as default
};
