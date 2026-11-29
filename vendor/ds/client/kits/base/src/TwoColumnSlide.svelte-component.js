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
  "eyebrow",
  "start",
  "end",
  "level",
  "label",
  "number",
  "total",
  "surface",
  "class"
]);
var root = $.from_html(`<div><div><!> <!></div> <div data-slide-columns=""><div data-slide-column="start"><!></div> <div data-slide-column="end"><!></div></div></div>`);
function TwoColumnSlide($$anchor, $$props) {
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
      "data-two-column-slide": true,
      children: ($$anchor2, $$slotProps) => {
        var div = root();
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
        var div_2 = $.sibling(div_1, 2);
        var div_3 = $.child(div_2);
        var node_2 = $.child(div_3);
        $.snippet(node_2, () => $$props.start);
        $.reset(div_3);
        var div_4 = $.sibling(div_3, 2);
        var node_3 = $.child(div_4);
        $.snippet(node_3, () => $$props.end);
        $.reset(div_4);
        $.reset(div_2);
        $.reset(div);
        $.template_effect(
          ($02, $1, $2, $3, $4) => {
            $.set_class(div, 1, $02);
            $.set_class(div_1, 1, $1);
            $.set_class(div_2, 1, $2);
            $.set_class(div_3, 1, $3);
            $.set_class(div_4, 1, $4);
          },
          [
            () => $.clsx(slots.body()),
            () => $.clsx(slots.header()),
            () => $.clsx(slots.columns()),
            () => $.clsx(slots.column()),
            () => $.clsx(slots.column())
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
  TwoColumnSlide as default
};
