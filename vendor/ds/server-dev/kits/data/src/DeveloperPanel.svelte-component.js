DeveloperPanel[$.FILENAME] = "kits/data/src/DeveloperPanel.svelte";
import * as $ from "svelte/internal/server";
import { Button, Icon, Tabs } from "@reddb-io/design-system/base";
import DeveloperRequestInspector from "./DeveloperRequestInspector.svelte-component.js";
import { clampDeveloperPanelHeight, developerPanelHeightForKey } from "./developer-panel.js";
import { developerPanelClasses as styles } from "./developer-panel.variants.js";
function DeveloperPanel($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const panelId = $.props_id($$renderer2);
      let {
        label = "Developer panel",
        desktopOnly = false,
        requests,
        open = false,
        contained = false,
        onopenchange,
        onrequestschange,
        children: extraTools,
        contexts = [],
        contextContent,
        contextToolbar,
        toolbarContexts,
        headerActions,
        requestActions,
        class: className = ""
      } = $$props;
      let root = void 0;
      let maximized = false;
      let resizedHeight = void 0;
      let measuredHeight = 0;
      let availableHeight = 0;
      let drag = void 0;
      function available() {
        return contained ? root?.parentElement?.clientHeight ?? 0 : window.innerHeight;
      }
      function startResize(event) {
        if (event.button !== 0 || !root) return;
        event.preventDefault();
        drag = {
          y: event.clientY,
          height: root.getBoundingClientRect().height
        };
        event.currentTarget instanceof HTMLElement && event.currentTarget.setPointerCapture(event.pointerId);
      }
      function moveResize(event) {
        if (drag) resizedHeight = clampDeveloperPanelHeight(drag.height + drag.y - event.clientY, available());
      }
      function resizeKey(event) {
        if (!root) return;
        const next = developerPanelHeightForKey(event.key, root.getBoundingClientRect().height, available());
        if (next !== null) {
          event.preventDefault();
          resizedHeight = next;
        }
      }
      const hasRequests = $.derived(() => requests !== void 0);
      const entries = $.derived(() => requests ?? []);
      let context = "requests";
      const contextItems = $.derived(() => [
        ...hasRequests() ? [{ value: "requests", label: "Requests" }] : [],
        ...contexts.filter((item) => !hasRequests() || item.value !== "requests")
      ]);
      function toggle() {
        open = !open;
        onopenchange?.(open);
      }
      $.prevent_snippet_stringification(
        // Empty header space is a pointer target; nested tabs and controls keep their own actions.
        panelControls
      );
      function panelControls($$renderer3) {
        $.validate_snippet_args($$renderer3);
        $$renderer3.push(`<div${$.attr_class($.clsx(styles.headerActions))}>`);
        $.push_element($$renderer3, "div", 87, 2);
        headerActions?.($$renderer3);
        $$renderer3.push(`<!---->`);
        Button($$renderer3, {
          variant: "ghost",
          size: "md",
          class: "w-[var(--reddb-spatial-control-height-md)] min-w-[var(--reddb-spatial-control-height-md)] p-0",
          "aria-label": maximized ? "Restore panel size" : "Maximize panel",
          title: maximized ? "Restore panel size" : "Maximize panel",
          onclick: () => maximized = !maximized,
          children: $.prevent_snippet_stringification(($$renderer4) => {
            Icon($$renderer4, {
              icon: maximized ? "restore" : "maximize",
              size: "md",
              color: "current",
              "aria-hidden": "true"
            });
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!---->`);
        Button($$renderer3, {
          variant: "ghost",
          size: "lg",
          class: "w-[var(--reddb-spatial-control-height-lg)] min-w-[var(--reddb-spatial-control-height-lg)] p-0",
          "aria-label": "Close",
          title: "Close",
          onclick: toggle,
          children: $.prevent_snippet_stringification(($$renderer4) => {
            Icon($$renderer4, {
              icon: "x",
              size: "md",
              color: "current",
              "aria-hidden": "true"
            });
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<section${$.attr("id", panelId)}${$.attr("aria-label", label)} data-developer-panel=""${$.attr("data-maximized", maximized && open)}${$.attr_class(`${styles.root} ${desktopOnly ? "hidden md:flex" : ""} ${contained ? "absolute max-h-full" : "fixed max-h-[100dvh]"} ${open ? maximized ? styles.maximized : styles.expanded : ""} ${className}`)}${$.attr_style("", {
        height: !open || resizedHeight === void 0 || maximized ? void 0 : `${resizedHeight}px`
      })}>`);
      $.push_element($$renderer2, "section", 90, 0);
      if (open && !maximized) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles.resize))} role="separator" tabindex="0" aria-label="Resize developer panel"${$.attr("aria-controls", panelId)} aria-orientation="horizontal"${$.attr("aria-valuemin", Math.min(160, Math.round(availableHeight)))}${$.attr("aria-valuemax", Math.round(availableHeight))}${$.attr("aria-valuenow", Math.round(measuredHeight))}>`);
        $.push_element($$renderer2, "div", 94, 4);
        $$renderer2.push(`</div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (!open) {
        $$renderer2.push(`<!--[0--><div data-developer-toolbar=""${$.attr_class($.clsx(styles.collapsedToolbar))}>`);
        $.push_element($$renderer2, "div", 97, 4);
        Button($$renderer2, {
          variant: "ghost",
          size: "sm",
          class: "w-full justify-start text-caption font-medium text-foreground",
          onclick: toggle,
          "aria-expanded": false,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(label)}${$.escape(hasRequests() ? ` \xB7 ${entries().length}` : "")}`);
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else if (contextItems().length === 0) {
        $$renderer2.push(`<!--[1--><div data-developer-toolbar=""${$.attr_class($.clsx(styles.toolbar))}>`);
        $.push_element($$renderer2, "div", 101, 4);
        Button($$renderer2, {
          variant: "ghost",
          size: "sm",
          class: "text-body font-medium text-foreground",
          onclick: toggle,
          "aria-expanded": true,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(label)}`);
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!---->`);
        panelControls($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
        $$renderer2.push(` <div class="flex min-h-0 flex-1 flex-col overflow-hidden">`);
        $.push_element($$renderer2, "div", 102, 4);
        if (contextToolbar && (!toolbarContexts || toolbarContexts.includes("content"))) {
          $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles.contextToolbar))}>`);
          $.push_element($$renderer2, "div", 103, 87);
          contextToolbar($$renderer2, { value: "content" });
          $$renderer2.push(`<!----></div>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <div${$.attr_class($.clsx(styles.customBody))}>`);
        $.push_element($$renderer2, "div", 104, 6);
        if (contextContent) {
          $$renderer2.push("<!--[0-->");
          contextContent($$renderer2, { value: "content" });
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push("<!--[-1-->");
          extraTools?.($$renderer2);
          $$renderer2.push(`<!---->`);
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
        {
          let leading = function($$renderer3) {
            $.validate_snippet_args($$renderer3);
            Button($$renderer3, {
              variant: "ghost",
              size: "sm",
              class: "self-center text-body font-medium text-foreground",
              onclick: toggle,
              "aria-expanded": true,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(label)}${$.escape(hasRequests() ? ` \xB7 ${entries().length}` : "")}`);
              }),
              $$slots: { default: true }
            });
          }, actions = function($$renderer3) {
            $.validate_snippet_args($$renderer3);
            panelControls($$renderer3);
          }, children = function($$renderer3, { value: activeContext }) {
            $.validate_snippet_args($$renderer3);
            if (contextToolbar && (!toolbarContexts || toolbarContexts.includes(activeContext))) {
              $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.contextToolbar))}>`);
              $.push_element($$renderer3, "div", 111, 93);
              contextToolbar($$renderer3, { value: activeContext });
              $$renderer3.push(`<!----></div>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> `);
            if (hasRequests() && activeContext === "requests") {
              $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.customBody))}>`);
              $.push_element($$renderer3, "div", 113, 10);
              if (extraTools) {
                $$renderer3.push("<!--[0-->");
                DeveloperRequestInspector($$renderer3, {
                  requests: entries(),
                  onrequestschange,
                  requestActions,
                  children: $.prevent_snippet_stringification(($$renderer4) => {
                    extraTools($$renderer4);
                    $$renderer4.push(`<!---->`);
                  }),
                  $$slots: { default: true }
                });
              } else {
                $$renderer3.push("<!--[-1-->");
                DeveloperRequestInspector($$renderer3, { requests: entries(), onrequestschange, requestActions });
              }
              $$renderer3.push(`<!--]--></div>`);
              $.pop_element();
            } else {
              $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.customBody))}>`);
              $.push_element($$renderer3, "div", 115, 10);
              if (contextContent) {
                $$renderer3.push("<!--[0-->");
                contextContent($$renderer3, { value: activeContext });
                $$renderer3.push(`<!---->`);
              } else if (!hasRequests()) {
                $$renderer3.push("<!--[1-->");
                extraTools?.($$renderer3);
                $$renderer3.push(`<!---->`);
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]--></div>`);
              $.pop_element();
            }
            $$renderer3.push(`<!--]-->`);
          };
          $.prevent_snippet_stringification(leading);
          $.prevent_snippet_stringification(actions);
          $.prevent_snippet_stringification(children);
          Tabs($$renderer2, {
            label: "Developer contexts",
            items: contextItems(),
            triggerClass: "text-caption",
            value: context,
            onvaluechange: (value) => context = value,
            class: styles.contexts,
            listClass: "order-last basis-full self-end [&>button]:shrink-0 @lg:order-none @lg:basis-auto",
            contentClass: styles.contextBody,
            leading,
            actions,
            children,
            $$slots: { leading: true, actions: true, default: true }
          });
        }
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
      $.bind_props($$props, { open });
    },
    DeveloperPanel
  );
}
DeveloperPanel.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var DeveloperPanel_default = DeveloperPanel;
export {
  DeveloperPanel_default as default
};
