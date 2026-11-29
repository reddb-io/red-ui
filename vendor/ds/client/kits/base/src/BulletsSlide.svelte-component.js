import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "items",
  "eyebrow",
  "level",
  "label",
  "number",
  "total",
  "surface",
  "class"
]);
var root = $.from_html(`<li> </li>`);
var root_1 = $.from_html(`<div><div><!> <!></div> <ul data-slide-points=""></ul></div>`);
function BulletsSlide($$anchor, $$props) {
  $.push($$props, true);
  const level = $.prop($$props, "level", 3, 2), surface = $.prop($$props, "surface", 3, "background"), rest = $.rest_props($$props, rest_excludes);
  const slots = slideLayout();
  {
    let $0 = $.derived(() => $$props.label ?? $$props.title);
    SlideFrame($$anchor, $.spread_props(() => rest, {
      get label() {
        return $.get($0);
      },
      get number() {
        return $$props.number;
      },
      get total() {
        return $$props.total;
      },
      get surface() {
        return surface();
      },
      get class() {
        return $$props.class;
      },
      "data-bullets-slide": true,
      children: ($$anchor2, $$slotProps) => {
        var div = root_1();
        var div_1 = $.child(div);
        var node = $.child(div_1);
        {
          var consequent = ($$anchor3) => {
            Eyebrow($$anchor3, {
              children: ($$anchor4, $$slotProps2) => {
                $.next();
                var text = $.text();
                $.template_effect(() => $.set_text(text, $$props.eyebrow));
                $.append($$anchor4, text);
              },
              $$slots: { default: true }
            });
          };
          $.if(node, ($$render) => {
            if ($$props.eyebrow) $$render(consequent);
          });
        }
        var node_1 = $.sibling(node, 2);
        Heading(node_1, {
          get level() {
            return level();
          },
          role: "title",
          children: ($$anchor3, $$slotProps2) => {
            $.next();
            var text_1 = $.text();
            $.template_effect(() => $.set_text(text_1, $$props.title));
            $.append($$anchor3, text_1);
          },
          $$slots: { default: true }
        });
        $.reset(div_1);
        var ul = $.sibling(div_1, 2);
        $.each(ul, 21, () => $$props.items, $.index, ($$anchor3, item) => {
          var li = root();
          var text_2 = $.only_child(li, true);
          $.template_effect(
            ($02) => {
              $.set_class(li, 1, $02);
              $.set_text(text_2, $.get(item));
            },
            [() => $.clsx(slots.item())]
          );
          $.append($$anchor3, li);
        });
        $.reset(ul);
        $.reset(div);
        $.template_effect(
          ($02, $1, $2) => {
            $.set_class(div, 1, $02);
            $.set_class(div_1, 1, $1);
            $.set_class(ul, 1, $2);
          },
          [
            () => $.clsx(slots.body()),
            () => $.clsx(slots.header()),
            () => $.clsx(slots.list())
          ]
        );
        $.append($$anchor2, div);
      },
      $$slots: { default: true }
    }));
  }
  $.pop();
}
export {
  BulletsSlide as default
};
