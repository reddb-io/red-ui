Menubar[$.FILENAME] = "kits/app/src/composites/Menubar.svelte";
import * as $ from "svelte/internal/server";
import { Menubar as Bits } from "bits-ui";
import {
  portalAppearance,
  Button,
  Icon,
  dropdownMenuGroups,
  dropdownMenuItems
} from "@reddb-io/design-system/base";
import { menubar } from "./menubar.variants.js";
function Menubar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        label,
        menus = [],
        value = "",
        onvaluechange,
        size = "md",
        loop = true,
        sideOffset = 8,
        collisionPadding = 8,
        class: className
      } = $$props;
      const slots = $.derived(() => menubar({ size }));
      function choose(item) {
        item.onselect?.();
      }
      const portal = portalAppearance(() => value !== "");
      function row($$renderer3, item, hasIcons) {
        $.validate_snippet_args($$renderer3);
        if (hasIcons) {
          $$renderer3.push(`<!--[0--><span data-menu-item-icon="" aria-hidden="true"${$.attr_class($.clsx(slots().icon()))}>`);
          $.push_element($$renderer3, "span", 45, 4);
          if (item.icon !== void 0) {
            $$renderer3.push("<!--[0-->");
            Icon($$renderer3, { icon: item.icon, size, "aria-hidden": "true" });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></span>`);
          $.pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> ${$.escape(item.label)}`);
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $.prevent_snippet_stringification(row);
        {
          let child = function($$renderer4, { props }) {
            $.validate_snippet_args($$renderer4);
            $$renderer4.push(`<div${$.attributes({
              ...props,
              ...portal.anchor,
              "data-command-menubar": true,
              "aria-label": label,
              class: $.clsx(slots().root({ class: className }))
            })}>`);
            $.push_element($$renderer4, "div", 54, 4);
            $$renderer4.push(`<!--[-->`);
            const each_array = $.ensure_array_like(menus);
            for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
              let menu = each_array[$$index_2];
              const contentId = `${uid}-${menu.id}-menu`;
              const groups = dropdownMenuGroups(menu.items);
              const hasIcons = dropdownMenuItems(menu.items).some((item) => item.icon !== void 0);
              if (Bits.Menu) {
                $$renderer4.push("<!--[-->");
                Bits.Menu($$renderer4, {
                  value: menu.id,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    {
                      let child2 = function($$renderer6, { props: triggerProps }) {
                        $.validate_snippet_args($$renderer6);
                        Button($$renderer6, $.spread_props([
                          triggerProps,
                          {
                            "data-menubar-trigger": true,
                            variant: "ghost",
                            size,
                            children: $.prevent_snippet_stringification(($$renderer7) => {
                              $$renderer7.push(`<!---->${$.escape(menu.label)}`);
                            }),
                            $$slots: { default: true }
                          }
                        ]));
                      };
                      $.prevent_snippet_stringification(child2);
                      if (Bits.Trigger) {
                        $$renderer5.push("<!--[-->");
                        Bits.Trigger($$renderer5, { disabled: menu.disabled, child: child2, $$slots: { child: true } });
                        $$renderer5.push("<!--]-->");
                      } else {
                        $$renderer5.push("<!--[!-->");
                        $$renderer5.push("<!--]-->");
                      }
                    }
                    $$renderer5.push(` `);
                    if (Bits.Portal) {
                      $$renderer5.push("<!--[-->");
                      Bits.Portal($$renderer5, {
                        to: portal.container,
                        children: $.prevent_snippet_stringification(($$renderer6) => {
                          {
                            let child2 = function($$renderer7, { props: contentProps, wrapperProps }) {
                              $.validate_snippet_args($$renderer7);
                              $$renderer7.push(`<div${$.attributes({ ...wrapperProps, ...portal.attributes })}>`);
                              $.push_element($$renderer7, "div", 77, 16);
                              $$renderer7.push(`<div${$.attributes({
                                ...contentProps,
                                id: contentId,
                                "data-menubar-surface": true,
                                "aria-label": `${menu.label} commands`,
                                class: $.clsx(slots().content())
                              })}>`);
                              $.push_element($$renderer7, "div", 78, 18);
                              $$renderer7.push(`<!--[-->`);
                              const each_array_1 = $.ensure_array_like(groups);
                              for (let index = 0, $$length2 = each_array_1.length; index < $$length2; index++) {
                                let group = each_array_1[index];
                                const headingId = `${contentId}-group-${index}`;
                                if (index > 0) {
                                  $$renderer7.push("<!--[0-->");
                                  if (Bits.Separator) {
                                    $$renderer7.push("<!--[-->");
                                    Bits.Separator($$renderer7, { class: slots().separator() });
                                    $$renderer7.push("<!--]-->");
                                  } else {
                                    $$renderer7.push("<!--[!-->");
                                    $$renderer7.push("<!--]-->");
                                  }
                                } else {
                                  $$renderer7.push("<!--[-1-->");
                                }
                                $$renderer7.push(`<!--]--> `);
                                if (Bits.Group) {
                                  $$renderer7.push("<!--[-->");
                                  Bits.Group($$renderer7, {
                                    class: slots().group(),
                                    "aria-labelledby": group.heading === void 0 ? void 0 : headingId,
                                    children: $.prevent_snippet_stringification(($$renderer8) => {
                                      if (group.heading !== void 0) {
                                        $$renderer8.push("<!--[0-->");
                                        if (Bits.GroupHeading) {
                                          $$renderer8.push("<!--[-->");
                                          Bits.GroupHeading($$renderer8, {
                                            id: headingId,
                                            class: slots().heading(),
                                            children: $.prevent_snippet_stringification(($$renderer9) => {
                                              $$renderer9.push(`<!---->${$.escape(group.heading)}`);
                                            }),
                                            $$slots: { default: true }
                                          });
                                          $$renderer8.push("<!--]-->");
                                        } else {
                                          $$renderer8.push("<!--[!-->");
                                          $$renderer8.push("<!--]-->");
                                        }
                                      } else {
                                        $$renderer8.push("<!--[-1-->");
                                      }
                                      $$renderer8.push(`<!--]--> <!--[-->`);
                                      const each_array_2 = $.ensure_array_like(group.items);
                                      for (let $$index = 0, $$length3 = each_array_2.length; $$index < $$length3; $$index++) {
                                        let item = each_array_2[$$index];
                                        {
                                          let child3 = function($$renderer9, { props: itemProps }) {
                                            $.validate_snippet_args($$renderer9);
                                            if (item.href !== void 0) {
                                              $$renderer9.push(`<!--[0--><a${$.attributes({ ...itemProps, href: item.href, class: $.clsx(slots().item()) })}>`);
                                              $.push_element($$renderer9, "a", 103, 32);
                                              row($$renderer9, item, hasIcons);
                                              $$renderer9.push(`<!----></a>`);
                                              $.pop_element();
                                            } else {
                                              $$renderer9.push(`<!--[-1--><div${$.attributes({ ...itemProps, class: $.clsx(slots().item()) })}>`);
                                              $.push_element($$renderer9, "div", 105, 32);
                                              row($$renderer9, item, hasIcons);
                                              $$renderer9.push(`<!----></div>`);
                                              $.pop_element();
                                            }
                                            $$renderer9.push(`<!--]-->`);
                                          };
                                          $.prevent_snippet_stringification(child3);
                                          if (Bits.Item) {
                                            $$renderer8.push("<!--[-->");
                                            Bits.Item($$renderer8, {
                                              disabled: item.disabled,
                                              onSelect: () => choose(item),
                                              child: child3,
                                              $$slots: { child: true }
                                            });
                                            $$renderer8.push("<!--]-->");
                                          } else {
                                            $$renderer8.push("<!--[!-->");
                                            $$renderer8.push("<!--]-->");
                                          }
                                        }
                                      }
                                      $$renderer8.push(`<!--]-->`);
                                    }),
                                    $$slots: { default: true }
                                  });
                                  $$renderer7.push("<!--]-->");
                                } else {
                                  $$renderer7.push("<!--[!-->");
                                  $$renderer7.push("<!--]-->");
                                }
                              }
                              $$renderer7.push(`<!--]--></div>`);
                              $.pop_element();
                              $$renderer7.push(`</div>`);
                              $.pop_element();
                            };
                            $.prevent_snippet_stringification(child2);
                            if (Bits.Content) {
                              $$renderer6.push("<!--[-->");
                              Bits.Content($$renderer6, {
                                id: contentId,
                                sideOffset,
                                avoidCollisions: true,
                                collisionPadding,
                                loop: true,
                                child: child2,
                                $$slots: { child: true }
                              });
                              $$renderer6.push("<!--]-->");
                            } else {
                              $$renderer6.push("<!--[!-->");
                              $$renderer6.push("<!--]-->");
                            }
                          }
                        }),
                        $$slots: { default: true }
                      });
                      $$renderer5.push("<!--]-->");
                    } else {
                      $$renderer5.push("<!--[!-->");
                      $$renderer5.push("<!--]-->");
                    }
                  }),
                  $$slots: { default: true }
                });
                $$renderer4.push("<!--]-->");
              } else {
                $$renderer4.push("<!--[!-->");
                $$renderer4.push("<!--]-->");
              }
            }
            $$renderer4.push(`<!--]--></div>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(child);
          if (Bits.Root) {
            $$renderer3.push("<!--[-->");
            Bits.Root($$renderer3, {
              onValueChange: onvaluechange,
              loop,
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
    Menubar
  );
}
Menubar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Menubar_default = Menubar;
export {
  Menubar_default as default
};
