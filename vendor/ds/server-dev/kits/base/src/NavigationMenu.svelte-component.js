NavigationMenu[$.FILENAME] = "kits/base/src/NavigationMenu.svelte";
import * as $ from "svelte/internal/server";
import { NavigationMenu as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { isNavigationMenuSection } from "./navigation-menu.behavior.js";
import { navigationMenu } from "./navigation-menu.variants.js";
import { popover as popoverAppearance } from "./popover.variants.js";
import { quietControl } from "./quiet-control.variants.js";
function NavigationMenu($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        items = [],
        value = "",
        onvaluechange,
        orientation = "horizontal",
        size = "md",
        delayDuration = 200,
        skipDelayDuration = 300,
        class: className
      } = $$props;
      const slots = $.derived(() => navigationMenu({ orientation, size }));
      function choose(link) {
        link.onselect?.();
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        {
          let child = function($$renderer4, { props: rootProps }) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<nav${$.attributes({
              ...rootProps,
              "aria-label": label,
              "data-navigation-menu-root": true,
              class: $.clsx(slots().root())
            })}>`);
            $.push_element($$renderer4, "nav", 46, 4);
            if (Bits.List) {
              $$renderer4.push("<!--[-->");
              Bits.List($$renderer4, {
                class: slots().list(),
                children: $.prevent_snippet_stringification(($$renderer5) => {
                  $$renderer5.push(`<!--[-->`);
                  const each_array = $.ensure_array_like(items);
                  for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
                    let item = each_array[$$index_2];
                    if (Bits.Item) {
                      $$renderer5.push("<!--[-->");
                      Bits.Item($$renderer5, {
                        value: item.id,
                        openOnHover: false,
                        children: $.prevent_snippet_stringification(($$renderer6) => {
                          if (isNavigationMenuSection(item)) {
                            $$renderer6.push("<!--[0-->");
                            {
                              let child2 = function($$renderer7, { props }) {
                                $.validate_snippet_args($$renderer7);
                                Button($$renderer7, $.spread_props([
                                  props,
                                  {
                                    "data-navigation-menu-control": true,
                                    "data-navigation-menu-trigger": true,
                                    variant: "ghost",
                                    size,
                                    class: slots().control(),
                                    children: $.prevent_snippet_stringification(($$renderer8) => {
                                      $$renderer8.push(`<!---->${$.escape(item.label)}`);
                                    }),
                                    $$slots: { default: true }
                                  }
                                ]));
                              };
                              $.prevent_snippet_stringification(child2);
                              if (Bits.Trigger) {
                                $$renderer6.push("<!--[-->");
                                Bits.Trigger($$renderer6, { child: child2, $$slots: { child: true } });
                                $$renderer6.push("<!--]-->");
                              } else {
                                $$renderer6.push("<!--[!-->");
                                $$renderer6.push("<!--]-->");
                              }
                            }
                            $$renderer6.push(` `);
                            if (Bits.Content) {
                              $$renderer6.push("<!--[-->");
                              Bits.Content($$renderer6, {
                                "data-navigation-menu-surface": true,
                                "aria-label": item.label,
                                class: popoverAppearance({ class: slots().content({ class: className }) }),
                                children: $.prevent_snippet_stringification(($$renderer7) => {
                                  $$renderer7.push(`<ul${$.attr_class($.clsx(slots().links()))}>`);
                                  $.push_element($$renderer7, "ul", 73, 16);
                                  $$renderer7.push(`<!--[-->`);
                                  const each_array_1 = $.ensure_array_like(item.links);
                                  for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
                                    let link = each_array_1[$$index];
                                    $$renderer7.push(`<li>`);
                                    $.push_element($$renderer7, "li", 75, 20);
                                    {
                                      let child2 = function($$renderer8, { props }) {
                                        $.validate_snippet_args($$renderer8);
                                        $$renderer8.push(`<a${$.attributes({
                                          ...props,
                                          href: link.href,
                                          class: $.clsx(quietControl({ ink: "foreground", class: slots().link() }))
                                        })}>`);
                                        $.push_element($$renderer8, "a", 78, 26);
                                        $$renderer8.push(`<span>`);
                                        $.push_element($$renderer8, "span", 79, 28);
                                        $$renderer8.push(`${$.escape(link.label)}</span>`);
                                        $.pop_element();
                                        $$renderer8.push(` `);
                                        if (link.description !== void 0) {
                                          $$renderer8.push(`<!--[0--><span${$.attr_class($.clsx(slots().description()))}>`);
                                          $.push_element($$renderer8, "span", 81, 30);
                                          $$renderer8.push(`${$.escape(link.description)}</span>`);
                                          $.pop_element();
                                        } else {
                                          $$renderer8.push("<!--[-1-->");
                                        }
                                        $$renderer8.push(`<!--]--></a>`);
                                        $.pop_element();
                                      };
                                      $.prevent_snippet_stringification(child2);
                                      if (Bits.Link) {
                                        $$renderer7.push("<!--[-->");
                                        Bits.Link($$renderer7, {
                                          active: link.active,
                                          onSelect: () => choose(link),
                                          child: child2,
                                          $$slots: { child: true }
                                        });
                                        $$renderer7.push("<!--]-->");
                                      } else {
                                        $$renderer7.push("<!--[!-->");
                                        $$renderer7.push("<!--]-->");
                                      }
                                    }
                                    $$renderer7.push(`</li>`);
                                    $.pop_element();
                                  }
                                  $$renderer7.push(`<!--]--></ul>`);
                                  $.pop_element();
                                }),
                                $$slots: { default: true }
                              });
                              $$renderer6.push("<!--]-->");
                            } else {
                              $$renderer6.push("<!--[!-->");
                              $$renderer6.push("<!--]-->");
                            }
                            $$renderer6.push(` `);
                            if (value !== item.id) {
                              $$renderer6.push(`<!--[0--><ul hidden=""${$.attr("data-navigation-menu-closed-links", item.id)}>`);
                              $.push_element($$renderer6, "ul", 96, 16);
                              $$renderer6.push(`<!--[-->`);
                              const each_array_2 = $.ensure_array_like(item.links);
                              for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
                                let link = each_array_2[$$index_1];
                                $$renderer6.push(`<li>`);
                                $.push_element($$renderer6, "li", 98, 20);
                                $$renderer6.push(`<a${$.attr("href", link.href)}${$.attr("aria-current", link.active ? "page" : void 0)}>`);
                                $.push_element($$renderer6, "a", 99, 22);
                                $$renderer6.push(`${$.escape(link.label)}`);
                                if (link.description !== void 0) {
                                  $$renderer6.push(`<!--[0--><span>`);
                                  $.push_element($$renderer6, "span", 100, 72);
                                  $$renderer6.push(`\u2014 ${$.escape(link.description)}</span>`);
                                  $.pop_element();
                                } else {
                                  $$renderer6.push("<!--[-1-->");
                                }
                                $$renderer6.push(`<!--]--></a>`);
                                $.pop_element();
                                $$renderer6.push(`</li>`);
                                $.pop_element();
                              }
                              $$renderer6.push(`<!--]--></ul>`);
                              $.pop_element();
                            } else {
                              $$renderer6.push("<!--[-1-->");
                            }
                            $$renderer6.push(`<!--]-->`);
                          } else {
                            $$renderer6.push("<!--[-1-->");
                            {
                              let child2 = function($$renderer7, { props }) {
                                $.validate_snippet_args($$renderer7);
                                $$renderer7.push(`<a${$.attributes({
                                  ...props,
                                  href: item.href,
                                  "data-navigation-menu-control": true,
                                  "aria-current": item.active ? "page" : void 0,
                                  class: $.clsx(quietControl({ ink: "foreground", class: slots().control() }))
                                })}>`);
                                $.push_element($$renderer7, "a", 109, 18);
                                $$renderer7.push(`${$.escape(item.label)}</a>`);
                                $.pop_element();
                              };
                              $.prevent_snippet_stringification(child2);
                              if (Bits.Link) {
                                $$renderer6.push("<!--[-->");
                                Bits.Link($$renderer6, {
                                  active: item.active,
                                  onSelect: () => choose(item),
                                  child: child2,
                                  $$slots: { child: true }
                                });
                                $$renderer6.push("<!--]-->");
                              } else {
                                $$renderer6.push("<!--[!-->");
                                $$renderer6.push("<!--]-->");
                              }
                            }
                          }
                          $$renderer6.push(`<!--]-->`);
                        }),
                        $$slots: { default: true }
                      });
                      $$renderer5.push("<!--]-->");
                    } else {
                      $$renderer5.push("<!--[!-->");
                      $$renderer5.push("<!--]-->");
                    }
                  }
                  $$renderer5.push(`<!--]-->`);
                }),
                $$slots: { default: true }
              });
              $$renderer4.push("<!--]-->");
            } else {
              $$renderer4.push("<!--[!-->");
              $$renderer4.push("<!--]-->");
            }
            $$renderer4.push(`</nav>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(child);
          if (Bits.Root) {
            $$renderer3.push("<!--[-->");
            Bits.Root($$renderer3, {
              onValueChange: onvaluechange,
              orientation,
              delayDuration,
              skipDelayDuration,
              get value() {
                return value;
              },
              set value($$value) {
                value = $$value;
                $$settled = false;
              },
              child,
              $$slots: { child: true }
            });
            $$renderer3.push("<!--]-->");
          } else {
            $$renderer3.push("<!--[!-->");
            $$renderer3.push("<!--]-->");
          }
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { value });
    },
    NavigationMenu
  );
}
NavigationMenu.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var NavigationMenu_default = NavigationMenu;
export {
  NavigationMenu_default as default
};
