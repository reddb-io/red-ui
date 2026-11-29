import * as $ from "svelte/internal/server";
import { Badge, Button, ScrollArea, StatusIndicator } from "@reddb-io/design-system/base";
import { navigationBadge, navigationMarkerLabel } from "./navigation.behavior.js";
import { sidebarPanel } from "./sidebar-panel.variants.js";
function SidebarPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $$renderer2.push(`<section${$.attributes({
      ...rest,
      "data-sidebar-panel": true,
      "aria-label": navigationMarkerLabel({ badge, badgeLabel, status }, title),
      class: $.clsx(styles.root({ class: className }))
    })}>`);
    if (toolbar || backHref || ondismiss) {
      $$renderer2.push(`<!--[0--><div data-sidebar-panel-toolbar=""${$.attr_class($.clsx(styles.toolbar()))}>`);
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
            children: ($$renderer3) => {
              $$renderer3.push(`<!---->${$.escape(backLabel)}`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push(`<!--[-1--><span></span>`);
        }
        $$renderer2.push(`<!--]--> `);
        if (ondismiss) {
          $$renderer2.push("<!--[0-->");
          Button($$renderer2, {
            variant: "ghost",
            size: "sm",
            "aria-label": `Close ${title}`,
            onclick: ondismiss,
            children: ($$renderer3) => {
              $$renderer3.push(`<!---->Close`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div${$.attr_class($.clsx(styles.header()))}><div class="flex min-w-0 flex-wrap items-center gap-[var(--reddb-spatial-gap-sm)]">`);
    $.element(
      $$renderer2,
      `h${headingLevel}`,
      () => {
        $$renderer2.push(` class="m-0 min-w-0 break-words text-heading"`);
      },
      () => {
        $$renderer2.push(`${$.escape(title)}`);
      }
    );
    $$renderer2.push(` `);
    if (badge !== void 0) {
      $$renderer2.push("<!--[0-->");
      Badge($$renderer2, {
        tone: badgeTone,
        variant: "filled",
        role: "img",
        "aria-label": badgeLabel ?? `${badge} notifications`,
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(navigationBadge(badge))}`);
        },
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
    $$renderer2.push(`<!--]--></div> `);
    if (actions) {
      $$renderer2.push(`<!--[0--><div data-sidebar-panel-actions=""${$.attr_class($.clsx(styles.actions()))}>`);
      actions($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (controls) {
      $$renderer2.push(`<!--[0--><div data-sidebar-panel-controls=""${$.attr_class($.clsx(styles.controls()))}>`);
      controls($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    ScrollArea($$renderer2, {
      label: `${title} items`,
      variant: "plain",
      class: styles.body(),
      children: ($$renderer3) => {
        children?.($$renderer3);
        $$renderer3.push(`<!---->`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----> `);
    if (footer) {
      $$renderer2.push(`<!--[0--><div data-sidebar-panel-footer=""${$.attr_class($.clsx(styles.footer()))}>`);
      footer($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section>`);
  });
}
export {
  SidebarPanel as default
};
