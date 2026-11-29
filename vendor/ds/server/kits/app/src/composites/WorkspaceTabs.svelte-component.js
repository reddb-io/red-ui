import * as $ from "svelte/internal/server";
import { Tabs as Bits } from "bits-ui";
import { Button, quietControl } from "@reddb-io/design-system/base";
import { workspaceTabs, workspaceSelection } from "../core/workspace-tabs.js";
import { workspaceTabsAppearance } from "../workspace-tabs.variants.js";
function WorkspaceTabs($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    if (Bits.Root) {
      $$renderer2.push("<!--[-->");
      Bits.Root($$renderer2, {
        class: "min-h-0 flex flex-1 flex-col",
        value: active(),
        onValueChange: select,
        activationMode: documents().some((item) => item.href) ? "manual" : "automatic",
        loop: true,
        children: ($$renderer3) => {
          $$renderer3.push(`<div${$.attr_class($.clsx(s.header()))}><div data-workspace-scroll=""${$.attr_class($.clsx(s.frame()))}${$.attr_style("", {
            "grid-template-columns": `repeat(${Math.max(documents().length, 1)},max-content)`
          })}>`);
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
              children: ($$renderer4) => {
                $$renderer4.push(`<!--[-->`);
                const each_array = $.ensure_array_like(documents());
                for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                  let item = each_array[$$index];
                  {
                    let child = function($$renderer5, { props }) {
                      function identity($$renderer6) {
                        $$renderer6.push(`<span class="min-w-0 truncate"${$.attr("title", item.label)}>${$.escape(item.label)}</span> `);
                        if (item.dirty || item.busy) {
                          $$renderer6.push(`<!--[0--><span${$.attr_class($.clsx(s.status()))} aria-hidden="true">${$.escape(item.dirty ? "\u2022" : "")}${$.escape(item.busy ? ` ${busyLabel}` : "")}</span><span${$.attr("id", `${uid}-${encodeURIComponent(item.id)}-status`)} class="sr-only">${$.escape([item.dirty ? dirtyLabel : "", item.busy ? busyLabel : ""].filter(Boolean).join(", "))}</span>`);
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
                        identity($$renderer5);
                        $$renderer5.push(`<!----></a>`);
                      } else {
                        $$renderer5.push(`<!--[-1--><button${$.attributes({
                          ...props,
                          class: $.clsx(quietControl({ ink: "foreground", class: props.class }))
                        })}>`);
                        identity($$renderer5);
                        $$renderer5.push(`<!----></button>`);
                      }
                      $$renderer5.push(`<!--]-->`);
                    };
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
              },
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
              Button($$renderer3, {
                size: "sm",
                variant: "ghost",
                disabled: item.disabled,
                tabindex: active() === item.id ? 0 : -1,
                class: s.closeButton(),
                "aria-label": `${closeLabel} ${item.label}`,
                onclick: () => requestClose(item.id),
                children: ($$renderer4) => {
                  $$renderer4.push(`<span aria-hidden="true">\xD7</span>`);
                },
                $$slots: { default: true }
              });
              $$renderer3.push(`<!----></div>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]-->`);
          }
          $$renderer3.push(`<!--]--></div> `);
          if (oncreaterequest) {
            $$renderer3.push("<!--[0-->");
            Button($$renderer3, {
              variant: "ghost",
              size: "sm",
              class: s.create(),
              "aria-label": createLabel,
              title: createLabel,
              onclick: oncreaterequest,
              children: ($$renderer4) => {
                $$renderer4.push(`<span aria-hidden="true">+</span>`);
              },
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div> <!--[-->`);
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
                children: ($$renderer4) => {
                  children?.($$renderer4, { id: item.id });
                  $$renderer4.push(`<!---->`);
                },
                $$slots: { default: true }
              });
              $$renderer3.push("<!--]-->");
            } else {
              $$renderer3.push("<!--[!-->");
              $$renderer3.push("<!--]-->");
            }
          }
          $$renderer3.push(`<!--]-->`);
        },
        $$slots: { default: true }
      });
      $$renderer2.push("<!--]-->");
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push("<!--]-->");
    }
    $$renderer2.push(` `);
    if (!documents().length && emptyLabel) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.empty()))}>${$.escape(emptyLabel)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  WorkspaceTabs as default
};
