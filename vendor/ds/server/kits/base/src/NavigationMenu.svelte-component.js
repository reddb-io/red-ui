import * as $ from "svelte/internal/server";
import { NavigationMenu as Bits } from "bits-ui";
import Button from "./Button.svelte-component.js";
import { isNavigationMenuSection } from "./navigation-menu.behavior.js";
import { navigationMenu } from "./navigation-menu.variants.js";
import { popover as popoverAppearance } from "./popover.variants.js";
import { quietControl } from "./quiet-control.variants.js";
function NavigationMenu($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
          $$renderer4.push(`<nav${$.attributes({
            ...rootProps,
            "aria-label": label,
            "data-navigation-menu-root": true,
            class: $.clsx(slots().root())
          })}>`);
          if (Bits.List) {
            $$renderer4.push("<!--[-->");
            Bits.List($$renderer4, {
              class: slots().list(),
              children: ($$renderer5) => {
                $$renderer5.push(`<!--[-->`);
                const each_array = $.ensure_array_like(items);
                for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
                  let item = each_array[$$index_2];
                  if (Bits.Item) {
                    $$renderer5.push("<!--[-->");
                    Bits.Item($$renderer5, {
                      value: item.id,
                      openOnHover: false,
                      children: ($$renderer6) => {
                        if (isNavigationMenuSection(item)) {
                          $$renderer6.push("<!--[0-->");
                          {
                            let child2 = function($$renderer7, { props }) {
                              Button($$renderer7, $.spread_props([
                                props,
                                {
                                  "data-navigation-menu-control": true,
                                  "data-navigation-menu-trigger": true,
                                  variant: "ghost",
                                  size,
                                  class: slots().control(),
                                  children: ($$renderer8) => {
                                    $$renderer8.push(`<!---->${$.escape(item.label)}`);
                                  },
                                  $$slots: { default: true }
                                }
                              ]));
                            };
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
                              children: ($$renderer7) => {
                                $$renderer7.push(`<ul${$.attr_class($.clsx(slots().links()))}><!--[-->`);
                                const each_array_1 = $.ensure_array_like(item.links);
                                for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
                                  let link = each_array_1[$$index];
                                  $$renderer7.push(`<li>`);
                                  {
                                    let child2 = function($$renderer8, { props }) {
                                      $$renderer8.push(`<a${$.attributes({
                                        ...props,
                                        href: link.href,
                                        class: $.clsx(quietControl({ ink: "foreground", class: slots().link() }))
                                      })}><span>${$.escape(link.label)}</span> `);
                                      if (link.description !== void 0) {
                                        $$renderer8.push(`<!--[0--><span${$.attr_class($.clsx(slots().description()))}>${$.escape(link.description)}</span>`);
                                      } else {
                                        $$renderer8.push("<!--[-1-->");
                                      }
                                      $$renderer8.push(`<!--]--></a>`);
                                    };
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
                                }
                                $$renderer7.push(`<!--]--></ul>`);
                              },
                              $$slots: { default: true }
                            });
                            $$renderer6.push("<!--]-->");
                          } else {
                            $$renderer6.push("<!--[!-->");
                            $$renderer6.push("<!--]-->");
                          }
                          $$renderer6.push(` `);
                          if (value !== item.id) {
                            $$renderer6.push(`<!--[0--><ul hidden=""${$.attr("data-navigation-menu-closed-links", item.id)}><!--[-->`);
                            const each_array_2 = $.ensure_array_like(item.links);
                            for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
                              let link = each_array_2[$$index_1];
                              $$renderer6.push(`<li><a${$.attr("href", link.href)}${$.attr("aria-current", link.active ? "page" : void 0)}>${$.escape(link.label)}`);
                              if (link.description !== void 0) {
                                $$renderer6.push(`<!--[0--><span>\u2014 ${$.escape(link.description)}</span>`);
                              } else {
                                $$renderer6.push("<!--[-1-->");
                              }
                              $$renderer6.push(`<!--]--></a></li>`);
                            }
                            $$renderer6.push(`<!--]--></ul>`);
                          } else {
                            $$renderer6.push("<!--[-1-->");
                          }
                          $$renderer6.push(`<!--]-->`);
                        } else {
                          $$renderer6.push("<!--[-1-->");
                          {
                            let child2 = function($$renderer7, { props }) {
                              $$renderer7.push(`<a${$.attributes({
                                ...props,
                                href: item.href,
                                "data-navigation-menu-control": true,
                                "aria-current": item.active ? "page" : void 0,
                                class: $.clsx(quietControl({ ink: "foreground", class: slots().control() }))
                              })}>${$.escape(item.label)}</a>`);
                            };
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
                      },
                      $$slots: { default: true }
                    });
                    $$renderer5.push("<!--]-->");
                  } else {
                    $$renderer5.push("<!--[!-->");
                    $$renderer5.push("<!--]-->");
                  }
                }
                $$renderer5.push(`<!--]-->`);
              },
              $$slots: { default: true }
            });
            $$renderer4.push("<!--]-->");
          } else {
            $$renderer4.push("<!--[!-->");
            $$renderer4.push("<!--]-->");
          }
          $$renderer4.push(`</nav>`);
        };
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
  });
}
export {
  NavigationMenu as default
};
