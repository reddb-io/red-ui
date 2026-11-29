import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { portalAppearance } from "./portal-appearance.runes.js";
import { LinkPreview as Bits } from "bits-ui";
import { link } from "./link.variants.js";
import { linkPreview as linkPreviewAppearance } from "./link-preview.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "href",
  "label",
  "previewLabel",
  "open",
  "onopenchange",
  "openDelay",
  "closeDelay",
  "side",
  "align",
  "sideOffset",
  "collisionPadding",
  "trigger",
  "children",
  "class",
  "triggerClass"
]);
var root = $.from_html(`<a><!></a>`);
var root_1 = $.from_html(`<div><div><!></div></div>`);
var root_2 = $.from_html(`<!> <!>`, 1);
function LinkPreview($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let open = $.prop($$props, "open", 15, false), openDelay = $.prop($$props, "openDelay", 3, 700), closeDelay = $.prop($$props, "closeDelay", 3, 300), side = $.prop($$props, "side", 3, "top"), align = $.prop($$props, "align", 3, "center"), sideOffset = $.prop($$props, "sideOffset", 3, 8), collisionPadding = $.prop($$props, "collisionPadding", 3, 8), rest = $.rest_props($$props, rest_excludes);
  const contentId = `${uid}-content`;
  const portal = portalAppearance(() => open());
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.component(node, () => Bits.Root, ($$anchor2, Bits_Root) => {
    Bits_Root($$anchor2, {
      get onOpenChange() {
        return $$props.onopenchange;
      },
      get openDelay() {
        return openDelay();
      },
      get closeDelay() {
        return closeDelay();
      },
      get open() {
        return open();
      },
      set open($$value) {
        open($$value);
      },
      children: ($$anchor3, $$slotProps) => {
        var fragment_1 = root_2();
        var node_1 = $.first_child(fragment_1);
        {
          const child = ($$anchor4, $$arg0) => {
            let props = () => ($$arg0?.()).props;
            var a = root();
            $.attribute_effect(
              a,
              ($0) => ({
                ...portal.anchor,
                ...rest,
                ...props(),
                href: $$props.href,
                "data-link-preview-trigger": true,
                role: "link",
                class: $0
              }),
              [() => link({ class: $$props.triggerClass })]
            );
            var node_2 = $.child(a);
            {
              var consequent = ($$anchor5) => {
                var fragment_2 = $.comment();
                var node_3 = $.first_child(fragment_2);
                $.snippet(node_3, () => $$props.trigger);
                $.append($$anchor5, fragment_2);
              };
              var alternate = ($$anchor5) => {
                var text = $.text();
                $.template_effect(() => $.set_text(text, $$props.label));
                $.append($$anchor5, text);
              };
              $.if(node_2, ($$render) => {
                if ($$props.trigger) $$render(consequent);
                else $$render(alternate, -1);
              });
            }
            $.reset(a);
            $.append($$anchor4, a);
          };
          $.component(node_1, () => Bits.Trigger, ($$anchor4, Bits_Trigger) => {
            Bits_Trigger($$anchor4, { child, $$slots: { child: true } });
          });
        }
        var node_4 = $.sibling(node_1, 2);
        $.component(node_4, () => Bits.Portal, ($$anchor4, Bits_Portal) => {
          Bits_Portal($$anchor4, {
            get to() {
              return portal.container;
            },
            children: ($$anchor5, $$slotProps2) => {
              var fragment_4 = $.comment();
              var node_5 = $.first_child(fragment_4);
              {
                const child = ($$anchor6, $$arg0) => {
                  let props = () => ($$arg0?.()).props;
                  let wrapperProps = () => ($$arg0?.()).wrapperProps;
                  var div = root_1();
                  $.attribute_effect(div, () => ({ ...wrapperProps(), ...portal.attributes }));
                  var div_1 = $.child(div);
                  $.attribute_effect(
                    div_1,
                    ($0) => ({
                      ...props(),
                      id: contentId,
                      "data-link-preview-surface": true,
                      "data-avoid-collisions": "true",
                      "data-collision-padding": collisionPadding(),
                      role: "dialog",
                      "aria-label": $$props.previewLabel,
                      class: $0
                    }),
                    [() => linkPreviewAppearance({ class: $$props.class })]
                  );
                  var node_6 = $.child(div_1);
                  $.snippet(node_6, () => $$props.children ?? $.noop);
                  $.reset(div_1);
                  $.reset(div);
                  $.append($$anchor6, div);
                };
                $.component(node_5, () => Bits.Content, ($$anchor6, Bits_Content) => {
                  Bits_Content($$anchor6, {
                    get id() {
                      return contentId;
                    },
                    get side() {
                      return side();
                    },
                    get align() {
                      return align();
                    },
                    get sideOffset() {
                      return sideOffset();
                    },
                    avoidCollisions: true,
                    get collisionPadding() {
                      return collisionPadding();
                    },
                    child,
                    $$slots: { child: true }
                  });
                });
              }
              $.append($$anchor5, fragment_4);
            },
            $$slots: { default: true }
          });
        });
        $.append($$anchor3, fragment_1);
      },
      $$slots: { default: true }
    });
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  LinkPreview as default
};
