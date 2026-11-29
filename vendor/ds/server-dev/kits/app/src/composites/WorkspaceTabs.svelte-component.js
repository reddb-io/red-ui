WorkspaceTabs[$.FILENAME] = "kits/app/src/composites/WorkspaceTabs.svelte";
import * as $ from "svelte/internal/server";
import { Tabs as Bits } from "bits-ui";
import { Button, quietControl } from "@reddb-io/design-system/base";
import { workspaceTabs, workspaceSelection } from "../core/workspace-tabs.js";
import { workspaceTabsAppearance } from "../workspace-tabs.variants.js";
function WorkspaceTabs($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        label,
        items,
        selected,
        onselectedchange,
        oncloserequest,
        oncreaterequest,
        createLabel = "New document",
        closeLabel = "Close",
        dirtyLabel = "Unsaved changes",
        busyLabel = "Running",
        panelClass,
        emptyLabel = "No open documents",
        children,
        class: className
      } = $$props;
      const s = workspaceTabsAppearance();
      let local = null;
      let root;
      let focus;
      const documents = $.derived(() => workspaceTabs(items));
      const active = $.derived(() => workspaceSelection(documents(), selected === void 0 ? local : selected));
      function select(id) {
        if (id === active()) return;
        if (selected === void 0) local = id;
        onselectedchange?.(id);
      }
      function requestClose(id) {
        const item = documents().find((item2) => item2.id === id);
        if (item && !item.disabled && item.closable !== false) oncloserequest?.(id);
      }
      $$renderer2.push(`<div data-workspace-tabs=""${$.attr_class($.clsx(s.root({ class: className })))}>`);
      $.push_element($$renderer2, "div", 65, 0);
      if (Bits.Root) {
        $$renderer2.push("<!--[-->");
        Bits.Root($$renderer2, {
          class: "min-h-0 flex flex-1 flex-col",
          value: active(),
          onValueChange: select,
          activationMode: documents().some((item) => item.href) ? "manual" : "automatic",
          loop: true,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div${$.attr_class($.clsx(s.header()))}>`);
            $.push_element($$renderer3, "div", 73, 4);
            $$renderer3.push(`<div data-workspace-scroll=""${$.attr_class($.clsx(s.frame()))}${$.attr_style("", {
              "grid-template-columns": `repeat(${Math.max(documents().length, 1)},max-content)`
            })}>`);
            $.push_element($$renderer3, "div", 74, 4);
            if (Bits.List) {
              $$renderer3.push("<!--[-->");
              Bits.List($$renderer3, {
                "aria-label": label,
                class: s.list(),
                onkeydown: (event) => {
                  if (event.key !== "Delete" || !(event.target instanceof HTMLElement) || event.target.getAttribute("role") !== "tab") return;
                  const id = event.target.dataset.workspaceTab;
                  if (id && oncloserequest) {
                    event.preventDefault();
                    requestClose(id);
                  }
                },
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!--[-->`);
                  const each_array = $.ensure_array_like(documents());
                  for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                    let item = each_array[$$index];
                    {
                      let child = function($$renderer5, { props }) {
                        $.validate_snippet_args($$renderer5);
                        $.prevent_snippet_stringification(identity);
                        function identity($$renderer6) {
                          $.validate_snippet_args($$renderer6);
                          $$renderer6.push(`<span class="min-w-0 truncate"${$.attr("title", item.label)}>`);
                          $.push_element($$renderer6, "span", 115, 12);
                          $$renderer6.push(`${$.escape(item.label)}</span>`);
                          $.pop_element();
                          $$renderer6.push(` `);
                          if (item.dirty || item.busy) {
                            $$renderer6.push(`<!--[0--><span${$.attr_class($.clsx(s.status()))} aria-hidden="true">`);
                            $.push_element($$renderer6, "span", 116, 41);
                            $$renderer6.push(`${$.escape(item.dirty ? "\u2022" : "")}${$.escape(item.busy ? ` ${busyLabel}` : "")}</span>`);
                            $.pop_element();
                            $$renderer6.push(`<span${$.attr("id", `${uid}-${encodeURIComponent(item.id)}-status`)} class="sr-only">`);
                            $.push_element($$renderer6, "span", 120, 15);
                            $$renderer6.push(`${$.escape([item.dirty ? dirtyLabel : "", item.busy ? busyLabel : ""].filter(Boolean).join(", "))}</span>`);
                            $.pop_element();
                          } else {
                            $$renderer6.push("<!--[-1-->");
                          }
                          $$renderer6.push(`<!--]-->`);
                        }
                        if (item.href) {
                          $$renderer5.push(`<!--[0--><a${$.attributes({
                            ...props,
                            class: $.clsx(quietControl({ ink: "foreground", class: props.class })),
                            href: item.disabled ? void 0 : item.href,
                            "aria-disabled": item.disabled || void 0
                          })}>`);
                          $.push_element($$renderer5, "a", 129, 16);
                          identity($$renderer5);
                          $$renderer5.push(`<!----></a>`);
                          $.pop_element();
                        } else {
                          $$renderer5.push(`<!--[-1--><button${$.attributes({
                            ...props,
                            class: $.clsx(quietControl({ ink: "foreground", class: props.class }))
                          })}>`);
                          $.push_element($$renderer5, "button", 143, 21);
                          identity($$renderer5);
                          $$renderer5.push(`<!----></button>`);
                          $.pop_element();
                        }
                        $$renderer5.push(`<!--]-->`);
                      };
                      $.prevent_snippet_stringification(child);
                      if (Bits.Trigger) {
                        $$renderer4.push("<!--[-->");
                        Bits.Trigger($$renderer4, {
                          value: item.id,
                          disabled: item.disabled,
                          "data-workspace-item": item.id,
                          "data-workspace-tab": item.id,
                          "aria-label": `${item.label}${item.busy ? `, ${busyLabel}` : ""}`,
                          "aria-describedby": item.dirty || item.busy ? `${uid}-${encodeURIComponent(item.id)}-status` : void 0,
                          class: quietControl({
                            ink: "foreground",
                            class: s.trigger({ withClose: !!oncloserequest && item.closable !== false })
                          }),
                          child,
                          $$slots: { child: true }
                        });
                        $$renderer4.push("<!--]-->");
                      } else {
                        $$renderer4.push("<!--[!-->");
                        $$renderer4.push("<!--]-->");
                      }
                    }
                  }
                  $$renderer4.push(`<!--]-->`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push("<!--]-->");
            } else {
              $$renderer3.push("<!--[!-->");
              $$renderer3.push("<!--]-->");
            }
            $$renderer3.push(` <!--[-->`);
            const each_array_1 = $.ensure_array_like(documents());
            for (let index = 0, $$length = each_array_1.length; index < $$length; index++) {
              let item = each_array_1[index];
              if (oncloserequest && item.closable !== false) {
                $$renderer3.push(`<!--[0--><div${$.attr("data-workspace-item", item.id)}${$.attr_class($.clsx(s.close()))}${$.attr_style("", { "grid-column": index + 1 })}>`);
                $.push_element($$renderer3, "div", 149, 55);
                Button($$renderer3, {
                  size: "sm",
                  variant: "ghost",
                  disabled: item.disabled,
                  tabindex: active() === item.id ? 0 : -1,
                  class: s.closeButton(),
                  "aria-label": `${closeLabel} ${item.label}`,
                  onclick: () => requestClose(item.id),
                  children: $.prevent_snippet_stringification(($$renderer4) => {
                    $$renderer4.push(`<span aria-hidden="true">`);
                    $.push_element($$renderer4, "span", 162, 15);
                    $$renderer4.push(`\xD7</span>`);
                    $.pop_element();
                  }),
                  $$slots: { default: true }
                });
                $$renderer3.push(`<!----></div>`);
                $.pop_element();
              } else {
                $$renderer3.push("<!--[-1-->");
              }
              $$renderer3.push(`<!--]-->`);
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            if (oncreaterequest) {
              $$renderer3.push("<!--[0-->");
              Button($$renderer3, {
                variant: "ghost",
                size: "sm",
                class: s.create(),
                "aria-label": createLabel,
                title: createLabel,
                onclick: oncreaterequest,
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<span aria-hidden="true">`);
                  $.push_element($$renderer4, "span", 167, 149);
                  $$renderer4.push(`+</span>`);
                  $.pop_element();
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
            $$renderer3.push(` <!--[-->`);
            const each_array_2 = $.ensure_array_like(documents());
            for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
              let item = each_array_2[$$index_2];
              if (Bits.Content) {
                $$renderer3.push("<!--[-->");
                Bits.Content($$renderer3, {
                  value: item.id,
                  hidden: active() !== item.id,
                  "data-workspace-panel": item.id,
                  class: s.panel({ class: panelClass }),
                  tabindex: 0,
                  children: $.prevent_snippet_stringification(($$renderer4) => {
                    children?.($$renderer4, { id: item.id });
                    $$renderer4.push(`<!---->`);
                  }),
                  $$slots: { default: true }
                });
                $$renderer3.push("<!--]-->");
              } else {
                $$renderer3.push("<!--[!-->");
                $$renderer3.push("<!--]-->");
              }
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        });
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $$renderer2.push(` `);
      if (!documents().length && emptyLabel) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.empty()))}>`);
        $.push_element($$renderer2, "p", 177, 39);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    WorkspaceTabs
  );
}
WorkspaceTabs.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var WorkspaceTabs_default = WorkspaceTabs;
export {
  WorkspaceTabs_default as default
};
