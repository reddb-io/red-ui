import * as $ from "svelte/internal/server";
import { applicationWorkspace } from "../application-workspace.variants.js";
import WorkspaceTabs from "./WorkspaceTabs.svelte-component.js";
function ApplicationWorkspace($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      landmarks = true,
      navigationLabel = "Navigation",
      documentLabel = "Documents",
      items,
      selected,
      onselectedchange,
      oncloserequest,
      emptyLabel,
      panelClass,
      navigation,
      toolbar,
      children: renderDocument,
      content,
      navigationClass,
      contentClass,
      class: className
    } = $$props;
    const styles = applicationWorkspace();
    $.element(
      $$renderer2,
      landmarks ? "section" : "div",
      () => {
        $$renderer2.push(`${$.attr("role", landmarks ? void 0 : "group")}${$.attr("aria-label", label)} data-application-workspace=""${$.attr_class($.clsx(styles.root({ class: className })))}`);
      },
      () => {
        if (navigation) {
          $$renderer2.push("<!--[0-->");
          $.element(
            $$renderer2,
            landmarks ? "aside" : "div",
            () => {
              $$renderer2.push(`${$.attr("role", landmarks ? void 0 : "group")}${$.attr("aria-label", navigationLabel)} data-application-workspace-navigation=""${$.attr_class($.clsx(styles.navigation({ class: navigationClass })))}`);
            },
            () => {
              navigation($$renderer2);
              $$renderer2.push(`<!---->`);
            }
          );
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <div data-application-workspace-content=""${$.attr_class($.clsx(styles.content({ class: contentClass })))}>`);
        if (toolbar) {
          $$renderer2.push(`<!--[0--><div data-application-workspace-toolbar=""${$.attr_class($.clsx(styles.toolbar()))}>`);
          toolbar($$renderer2);
          $$renderer2.push(`<!----></div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (items) {
          $$renderer2.push("<!--[0-->");
          {
            let children = function($$renderer3, item) {
              renderDocument?.($$renderer3, item);
              $$renderer3.push(`<!---->`);
            };
            WorkspaceTabs($$renderer2, {
              label: documentLabel,
              items,
              selected,
              onselectedchange,
              oncloserequest,
              emptyLabel,
              panelClass,
              class: "min-h-0 flex-1",
              children,
              $$slots: { default: true }
            });
          }
        } else {
          $$renderer2.push("<!--[-1-->");
          content?.($$renderer2);
          $$renderer2.push(`<!---->`);
        }
        $$renderer2.push(`<!--]--></div>`);
      }
    );
  });
}
export {
  ApplicationWorkspace as default
};
