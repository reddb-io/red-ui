ApplicationWorkspace[$.FILENAME] = "kits/app/src/composites/ApplicationWorkspace.svelte";
import * as $ from "svelte/internal/server";
import { applicationWorkspace } from "../application-workspace.variants.js";
import WorkspaceTabs from "./WorkspaceTabs.svelte-component.js";
function ApplicationWorkspace($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      const $$tag = landmarks ? "section" : "div";
      $.validate_dynamic_element_tag(() => $$tag);
      $.validate_void_dynamic_element(() => $$tag);
      $.push_element($$renderer2, $$tag, 27, 0);
      $.element(
        $$renderer2,
        $$tag,
        () => {
          $$renderer2.push(`${$.attr("role", landmarks ? void 0 : "group")}${$.attr("aria-label", label)} data-application-workspace=""${$.attr_class($.clsx(styles.root({ class: className })))}`);
        },
        () => {
          if (navigation) {
            $$renderer2.push("<!--[0-->");
            const $$tag_1 = landmarks ? "aside" : "div";
            $.validate_dynamic_element_tag(() => $$tag_1);
            $.validate_void_dynamic_element(() => $$tag_1);
            $.push_element($$renderer2, $$tag_1, 29, 4);
            $.element(
              $$renderer2,
              $$tag_1,
              () => {
                $$renderer2.push(`${$.attr("role", landmarks ? void 0 : "group")}${$.attr("aria-label", navigationLabel)} data-application-workspace-navigation=""${$.attr_class($.clsx(styles.navigation({ class: navigationClass })))}`);
              },
              () => {
                navigation($$renderer2);
                $$renderer2.push(`<!---->`);
              }
            );
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> <div data-application-workspace-content=""${$.attr_class($.clsx(styles.content({ class: contentClass })))}>`);
          $.push_element($$renderer2, "div", 31, 2);
          if (toolbar) {
            $$renderer2.push(`<!--[0--><div data-application-workspace-toolbar=""${$.attr_class($.clsx(styles.toolbar()))}>`);
            $.push_element($$renderer2, "div", 32, 17);
            toolbar($$renderer2);
            $$renderer2.push(`<!----></div>`);
            $.pop_element();
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> `);
          if (items) {
            $$renderer2.push("<!--[0-->");
            {
              let children = function($$renderer3, item) {
                $.validate_snippet_args($$renderer3);
                renderDocument?.($$renderer3, item);
                $$renderer3.push(`<!---->`);
              };
              $.prevent_snippet_stringification(children);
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
          $.pop_element();
        }
      );
      $.pop_element();
    },
    ApplicationWorkspace
  );
}
ApplicationWorkspace.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ApplicationWorkspace_default = ApplicationWorkspace;
export {
  ApplicationWorkspace_default as default
};
