Navbar[$.FILENAME] = "kits/base/src/Navbar.svelte";
import * as $ from "svelte/internal/server";
import { onDestroy } from "svelte";
import { navigationDisclosure } from "./navigation.js";
import Button from "./Button.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import Link from "./Link.svelte-component.js";
import { navbar } from "./navbar.variants.js";
import { quietControl } from "./quiet-control.variants.js";
import { arrangements } from "./core/navbar.js";
import { arrangements as arrangements2, NAVBAR_ALIGNMENTS, NAVBAR_COLLAPSE } from "./core/navbar.js";
function Navbar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        links = [],
        collapse = "responsive",
        align = "start",
        open = false,
        onopenchange,
        label = "Main",
        menuLabel = "Menu",
        brand,
        actions,
        class: className
      } = $$props;
      const panelId = `${uid}-menu`;
      let root = void 0;
      const styles = $.derived(() => navbar({ collapse, align, open }));
      const shown = $.derived(() => arrangements(collapse));
      const disclosure = navigationDisclosure(() => setOpen(false));
      onDestroy(() => disclosure?.destroy());
      function currentValue(link) {
        if (link.current === true || link.active) return "page";
        return link.current || void 0;
      }
      function setOpen(next) {
        if (open === next) return;
        open = next;
        onopenchange?.(next);
      }
      function dismiss() {
        if (!open) return;
        setOpen(false);
        root?.querySelector("[data-navbar-toggle]")?.focus();
      }
      $$renderer2.push(`<nav${$.attr("aria-label", label)} data-navbar=""${$.attr("data-navbar-align", align)}${$.attr("data-navbar-collapse", collapse)}${$.attr_class($.clsx(styles().root({ class: className })))}>`);
      $.push_element($$renderer2, "nav", 82, 0);
      if (shown().rail) {
        $$renderer2.push(`<!--[0--><div data-navbar-arrangement="rail"${$.attr_class($.clsx(styles().rail()))}>`);
        $.push_element($$renderer2, "div", 91, 4);
        $$renderer2.push(`<div data-navbar-region="brand"${$.attr_class($.clsx(styles().brand()))}>`);
        $.push_element($$renderer2, "div", 92, 6);
        brand?.($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (links.length > 0) {
          $$renderer2.push(`<!--[0--><ul data-navbar-region="links"${$.attr_class($.clsx(styles().links()))}>`);
          $.push_element($$renderer2, "ul", 94, 8);
          $$renderer2.push(`<!--[-->`);
          const each_array = $.ensure_array_like(links);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let link = each_array[$$index];
            $$renderer2.push(`<li${$.attr_class($.clsx(styles().item()))}>`);
            $.push_element($$renderer2, "li", 96, 12);
            if (link.disabled && link.href !== void 0) {
              $$renderer2.push(`<!--[0--><a aria-disabled="true"${$.attr("data-navbar-link", link.id)}${$.attr_class($.clsx(quietControl({ class: styles().link() })))}>`);
              $.push_element($$renderer2, "a", 98, 16);
              $$renderer2.push(`${$.escape(link.label)}</a>`);
              $.pop_element();
            } else if (link.href !== void 0) {
              $$renderer2.push("<!--[1-->");
              Link($$renderer2, {
                href: link.href,
                "aria-current": currentValue(link),
                "data-navbar-link": link.id,
                class: quietControl({ class: styles().link() }),
                onclick: link.onselect,
                children: $.prevent_snippet_stringification(($$renderer3) => {
                  $$renderer3.push(`<!---->${$.escape(link.label)}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer2.push("<!--[-1-->");
              Button($$renderer2, {
                variant: "ghost",
                disabled: link.disabled,
                "aria-current": currentValue(link),
                "data-navbar-link": link.id,
                class: styles().link(),
                onclick: link.onselect,
                children: $.prevent_snippet_stringification(($$renderer3) => {
                  $$renderer3.push(`<!---->${$.escape(link.label)}`);
                }),
                $$slots: { default: true }
              });
            }
            $$renderer2.push(`<!--]--></li>`);
            $.pop_element();
          }
          $$renderer2.push(`<!--]--></ul>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <div data-navbar-region="actions"${$.attr_class($.clsx(styles().actions()))}>`);
        $.push_element($$renderer2, "div", 121, 6);
        actions?.($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (shown().compact) {
        $$renderer2.push(`<!--[0--><div data-navbar-arrangement="compact"${$.attr_class($.clsx(styles().compact()))}>`);
        $.push_element($$renderer2, "div", 126, 4);
        $$renderer2.push(`<div data-navbar-region="brand"${$.attr_class($.clsx(styles().brand()))}>`);
        $.push_element($$renderer2, "div", 127, 6);
        brand?.($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        Button($$renderer2, {
          variant: "ghost",
          class: styles().toggle(),
          "data-navbar-toggle": true,
          "aria-label": menuLabel,
          "aria-expanded": open,
          "aria-controls": panelId,
          onclick: () => setOpen(!open),
          children: $.prevent_snippet_stringification(($$renderer3) => {
            Icon($$renderer3, { icon: "menu", size: "sm", "aria-hidden": "true" });
            $$renderer3.push(`<!---->${$.escape(menuLabel)}`);
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
        $$renderer2.push(` <div${$.attr("id", panelId)} data-navbar-panel=""${$.attr("hidden", !open)}${$.attr_class($.clsx(styles().panel()))}>`);
        $.push_element($$renderer2, "div", 138, 4);
        if (links.length > 0) {
          $$renderer2.push(`<!--[0--><ul data-navbar-region="links"${$.attr_class($.clsx(styles().panelLinks()))}>`);
          $.push_element($$renderer2, "ul", 140, 8);
          $$renderer2.push(`<!--[-->`);
          const each_array_1 = $.ensure_array_like(links);
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let link = each_array_1[$$index_1];
            $$renderer2.push(`<li>`);
            $.push_element($$renderer2, "li", 142, 12);
            if (link.disabled && link.href !== void 0) {
              $$renderer2.push(`<!--[0--><a aria-disabled="true"${$.attr("data-navbar-link", link.id)}${$.attr_class($.clsx(quietControl({ class: styles().panelLink() })))}>`);
              $.push_element($$renderer2, "a", 144, 16);
              $$renderer2.push(`${$.escape(link.label)}</a>`);
              $.pop_element();
            } else if (link.href !== void 0) {
              $$renderer2.push("<!--[1-->");
              Link($$renderer2, {
                href: link.href,
                "aria-current": currentValue(link),
                "data-navbar-link": link.id,
                class: quietControl({ class: styles().panelLink() }),
                onclick: () => {
                  link.onselect?.();
                  setOpen(false);
                },
                children: $.prevent_snippet_stringification(($$renderer3) => {
                  $$renderer3.push(`<!---->${$.escape(link.label)}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer2.push("<!--[-1-->");
              Button($$renderer2, {
                variant: "ghost",
                disabled: link.disabled,
                "aria-current": currentValue(link),
                "data-navbar-link": link.id,
                class: styles().panelLink(),
                onclick: () => {
                  link.onselect?.();
                  setOpen(false);
                },
                children: $.prevent_snippet_stringification(($$renderer3) => {
                  $$renderer3.push(`<!---->${$.escape(link.label)}`);
                }),
                $$slots: { default: true }
              });
            }
            $$renderer2.push(`<!--]--></li>`);
            $.pop_element();
          }
          $$renderer2.push(`<!--]--></ul>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <div data-navbar-region="actions"${$.attr_class($.clsx(styles().actions()))}>`);
        $.push_element($$renderer2, "div", 173, 6);
        actions?.($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
        $$renderer2.push(`</div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></nav>`);
      $.pop_element();
      $.bind_props($$props, { open });
    },
    Navbar
  );
}
Navbar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Navbar_default = Navbar;
export {
  NAVBAR_ALIGNMENTS,
  NAVBAR_COLLAPSE,
  arrangements2 as arrangements,
  Navbar_default as default
};
