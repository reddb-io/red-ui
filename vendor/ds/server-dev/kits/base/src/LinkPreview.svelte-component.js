LinkPreview[$.FILENAME] = "kits/base/src/LinkPreview.svelte";
import * as $ from "svelte/internal/server";
import { portalAppearance } from "./portal-appearance.runes.js";
import { LinkPreview as Bits } from "bits-ui";
import { link } from "./link.variants.js";
import { linkPreview as linkPreviewAppearance } from "./link-preview.variants.js";
function LinkPreview($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const uid = $.props_id($$renderer2);
      let {
        href,
        label,
        previewLabel,
        open = false,
        onopenchange,
        openDelay = 700,
        closeDelay = 300,
        side = "top",
        align = "center",
        sideOffset = 8,
        collisionPadding = 8,
        trigger,
        children,
        class: className,
        triggerClass,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const contentId = `${uid}-content`;
      const portal = portalAppearance(() => open);
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        if (Bits.Root) {
          $$renderer3.push("<!--[-->");
          Bits.Root($$renderer3, {
            onOpenChange: onopenchange,
            openDelay,
            closeDelay,
            get open() {
              return open;
            },
            set open($$value) {
              open = $$value;
              $$settled = false;
            },
            children: $.prevent_snippet_stringification(($$renderer4) => {
              {
                let child = function($$renderer5, { props }) {
                  $.validate_snippet_args($$renderer5);
                  $$renderer5.push(`<a${$.attributes({
                    ...portal.anchor,
                    ...rest,
                    ...props,
                    href,
                    "data-link-preview-trigger": true,
                    role: "link",
                    class: $.clsx(link({ class: triggerClass }))
                  })}>`);
                  $.push_element($$renderer5, "a", 54, 6);
                  if (trigger) {
                    $$renderer5.push("<!--[0-->");
                    trigger($$renderer5);
                    $$renderer5.push(`<!---->`);
                  } else {
                    $$renderer5.push(`<!--[-1-->${$.escape(label)}`);
                  }
                  $$renderer5.push(`<!--]--></a>`);
                  $.pop_element();
                };
                $.prevent_snippet_stringification(child);
                if (Bits.Trigger) {
                  $$renderer4.push("<!--[-->");
                  Bits.Trigger($$renderer4, { child, $$slots: { child: true } });
                  $$renderer4.push("<!--]-->");
                } else {
                  $$renderer4.push("<!--[!-->");
                  $$renderer4.push("<!--]-->");
                }
              }
              $$renderer4.push(` `);
              if (Bits.Portal) {
                $$renderer4.push("<!--[-->");
                Bits.Portal($$renderer4, {
                  to: portal.container,
                  children: $.prevent_snippet_stringification(($$renderer5) => {
                    {
                      let child = function($$renderer6, { props, wrapperProps }) {
                        $.validate_snippet_args($$renderer6);
                        $$renderer6.push(`<div${$.attributes({ ...wrapperProps, ...portal.attributes })}>`);
                        $.push_element($$renderer6, "div", 78, 8);
                        $$renderer6.push(`<div${$.attributes({
                          ...props,
                          id: contentId,
                          "data-link-preview-surface": true,
                          "data-avoid-collisions": "true",
                          "data-collision-padding": collisionPadding,
                          role: "dialog",
                          "aria-label": previewLabel,
                          class: $.clsx(linkPreviewAppearance({ class: className }))
                        })}>`);
                        $.push_element($$renderer6, "div", 79, 10);
                        children?.($$renderer6);
                        $$renderer6.push(`<!----></div>`);
                        $.pop_element();
                        $$renderer6.push(`</div>`);
                        $.pop_element();
                      };
                      $.prevent_snippet_stringification(child);
                      if (Bits.Content) {
                        $$renderer5.push("<!--[-->");
                        Bits.Content($$renderer5, {
                          id: contentId,
                          side,
                          align,
                          sideOffset,
                          avoidCollisions: true,
                          collisionPadding,
                          child,
                          $$slots: { child: true }
                        });
                        $$renderer5.push("<!--]-->");
                      } else {
                        $$renderer5.push("<!--[!-->");
                        $$renderer5.push("<!--]-->");
                      }
                    }
                  }),
                  $$slots: { default: true }
                });
                $$renderer4.push("<!--]-->");
              } else {
                $$renderer4.push("<!--[!-->");
                $$renderer4.push("<!--]-->");
              }
            }),
            $$slots: { default: true }
          });
          $$renderer3.push("<!--]-->");
        } else {
          $$renderer3.push("<!--[!-->");
          $$renderer3.push("<!--]-->");
        }
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      $.bind_props($$props, { open });
    },
    LinkPreview
  );
}
LinkPreview.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var LinkPreview_default = LinkPreview;
export {
  LinkPreview_default as default
};
