Tabs[$.FILENAME] = "kits/base/src/Tabs.svelte";
import * as $ from "svelte/internal/server";
import { tick } from "svelte";
import { Tabs as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { tabs } from "./tabs.variants.js";
function Tabs($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const ownerId = $.props_id($$renderer2);
      let {
        label,
        items,
        value = "",
        orientation = "horizontal",
        disabled = false,
        followHash = false,
        onvaluechange,
        onchange,
        children,
        actions,
        leading,
        class: className,
        listClass,
        triggerClass,
        contentClass
      } = $$props;
      const styles = tabs();
      let root = void 0;
      const selected = $.derived(() => items.some((item) => !item.disabled && item.value === value) ? value : items.find((item) => !item.disabled)?.value ?? "");
      function select(next) {
        if (next === selected()) return;
        value = next;
        onvaluechange?.(next);
        onchange?.(next);
      }
      async function selectFragment() {
        if (!root || !location.hash) return;
        const targetId = decodeURIComponent(location.hash.slice(1));
        const target = document.getElementById(targetId);
        if (!target || !root.contains(target)) return;
        const panel = [...root.querySelectorAll("[data-tabs-owner]")].filter((candidate) => candidate.dataset.tabsOwner === ownerId).find((candidate) => candidate.contains(target));
        const next = panel?.dataset.tabValue;
        if (!next || !items.some((item) => item.value === next && !item.disabled)) return;
        select(next);
        await tick();
        await new Promise((resolve) => setTimeout(resolve));
        const visibleTarget = document.getElementById(targetId);
        visibleTarget?.focus({ preventScroll: true });
        if (typeof visibleTarget?.scrollIntoView === "function") {
          visibleTarget.scrollIntoView({ block: "nearest" });
        }
      }
      $.prevent_snippet_stringification(tabList);
      function tabList($$renderer3) {
        $.validate_snippet_args($$renderer3);
        if (Bits.List) {
          $$renderer3.push("<!--[-->");
          Bits.List($$renderer3, {
            "aria-label": label,
            class: styles.list({
              class: `${actions || leading ? "min-w-0 flex-1 border-b-0" : ""} ${listClass ?? ""}`
            }),
            children: $.prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = $.ensure_array_like(items);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let item = each_array[$$index];
                {
                  let child = function($$renderer5, { props }) {
                    $.validate_snippet_args($$renderer5);
                    Button($$renderer5, $.spread_props([
                      props,
                      {
                        variant: "ghost",
                        size: "sm",
                        class: styles.trigger({ class: triggerClass }),
                        children: $.prevent_snippet_stringification(($$renderer6) => {
                          $$renderer6.push(`<!---->${$.escape(item.label)}`);
                        }),
                        $$slots: { default: true }
                      }
                    ]));
                  };
                  $.prevent_snippet_stringification(child);
                  if (Bits.Trigger) {
                    $$renderer4.push("<!--[-->");
                    Bits.Trigger($$renderer4, {
                      value: item.value,
                      disabled: item.disabled,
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
      }
      $$renderer2.push(`<div data-tabs=""${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "div", 107, 0);
      if (Bits.Root) {
        $$renderer2.push("<!--[-->");
        Bits.Root($$renderer2, {
          value: selected(),
          onValueChange: select,
          orientation,
          activationMode: "automatic",
          loop: true,
          disabled,
          "aria-label": label,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            if (actions || leading) {
              $$renderer3.push(`<!--[0--><div data-tabs-header=""${$.attr_class($.clsx(styles.bar()))}>`);
              $.push_element($$renderer3, "div", 123, 6);
              leading?.($$renderer3);
              $$renderer3.push(`<!---->`);
              tabList($$renderer3);
              $$renderer3.push(`<!---->`);
              actions?.($$renderer3);
              $$renderer3.push(`<!----></div>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
              tabList($$renderer3);
            }
            $$renderer3.push(`<!--]--> <!--[-->`);
            const each_array_1 = $.ensure_array_like(items);
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let item = each_array_1[$$index_1];
              if (Bits.Content) {
                $$renderer3.push("<!--[-->");
                Bits.Content($$renderer3, {
                  value: item.value,
                  class: styles.content({ class: contentClass }),
                  tabindex: 0,
                  "data-tabs-owner": ownerId,
                  "data-tab-value": item.value,
                  children: $.prevent_snippet_stringification(($$renderer4) => {
                    children?.($$renderer4, { value: item.value });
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
      $$renderer2.push(`</div>`);
      $.pop_element();
      $.bind_props($$props, { value });
    },
    Tabs
  );
}
Tabs.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Tabs_default = Tabs;
export {
  Tabs_default as default
};
