ShortcutHelp[$.FILENAME] = "kits/app/src/composites/ShortcutHelp.svelte";
import * as $ from "svelte/internal/server";
import { Dialog, Kbd } from "@reddb-io/design-system/base";
import { shortcutGroups } from "../core/shortcut-help.js";
import { shortcutHelp } from "../shortcut-help.variants.js";
function ShortcutHelp($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        title,
        groups,
        triggerLabel,
        open = false,
        onopenchange,
        emptyLabel = "No shortcuts available",
        class: className
      } = $$props;
      const s = shortcutHelp();
      const visible = $.derived(() => shortcutGroups(groups));
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        Dialog($$renderer3, {
          title,
          triggerLabel,
          onopenchange,
          get open() {
            return open;
          },
          set open($$value) {
            open = $$value;
            $$settled = false;
          },
          children: $.prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<div data-shortcut-help=""${$.attr_class($.clsx(s.root({ class: className })))}>`);
            $.push_element($$renderer4, "div", 28, 2);
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(visible());
            for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
              let group = each_array[$$index_2];
              $$renderer4.push(`<section${$.attr_class($.clsx(s.group()))}${$.attr("aria-label", group.label)}>`);
              $.push_element($$renderer4, "section", 29, 39);
              $$renderer4.push(`<h3${$.attr_class($.clsx(s.title()))}>`);
              $.push_element($$renderer4, "h3", 33, 8);
              $$renderer4.push(`${$.escape(group.label)}</h3>`);
              $.pop_element();
              $$renderer4.push(` `);
              if (group.description) {
                $$renderer4.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>`);
                $.push_element($$renderer4, "p", 34, 31);
                $$renderer4.push(`${$.escape(group.description)}</p>`);
                $.pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--> <ul${$.attr_class($.clsx(s.list()))}>`);
              $.push_element($$renderer4, "ul", 37, 8);
              $$renderer4.push(`<!--[-->`);
              const each_array_1 = $.ensure_array_like(group.items);
              for (let $$index_1 = 0, $$length2 = each_array_1.length; $$index_1 < $$length2; $$index_1++) {
                let item = each_array_1[$$index_1];
                $$renderer4.push(`<li${$.attr_class($.clsx(s.item()))}>`);
                $.push_element($$renderer4, "li", 38, 47);
                $$renderer4.push(`<span${$.attr_class($.clsx(s.name()))}>`);
                $.push_element($$renderer4, "span", 39, 14);
                $$renderer4.push(`${$.escape(item.label)}</span>`);
                $.pop_element();
                $$renderer4.push(`<span${$.attr_class($.clsx(s.keys()))}>`);
                $.push_element($$renderer4, "span", 39, 56);
                $$renderer4.push(`<!--[-->`);
                const each_array_2 = $.ensure_array_like(item.keys);
                for (let index = 0, $$length3 = each_array_2.length; index < $$length3; index++) {
                  let key = each_array_2[index];
                  Kbd($$renderer4, { keys: [key], size: "sm" });
                }
                $$renderer4.push(`<!--]--></span>`);
                $.pop_element();
                $$renderer4.push(`</li>`);
                $.pop_element();
              }
              $$renderer4.push(`<!--]--></ul>`);
              $.pop_element();
              $$renderer4.push(`</section>`);
              $.pop_element();
            }
            $$renderer4.push(`<!--]--> `);
            if (!visible().length) {
              $$renderer4.push(`<!--[0--><p${$.attr_class($.clsx(s.description()))}>`);
              $.push_element($$renderer4, "p", 48, 25);
              $$renderer4.push(`${$.escape(emptyLabel)}</p>`);
              $.pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
          }),
          $$slots: { default: true }
        });
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { open });
    },
    ShortcutHelp
  );
}
ShortcutHelp.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ShortcutHelp_default = ShortcutHelp;
export {
  ShortcutHelp_default as default
};
