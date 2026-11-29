import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Eyebrow from "./Eyebrow.svelte-component.js";
import Heading from "./Heading.svelte-component.js";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "eyebrow",
  "subtitle",
  "presenter",
  "level",
  "label",
  "number",
  "total",
  "surface",
  "class"
]);
var root = $.from_html(`<p data-slide-subtitle=""> </p>`);
var root_1 = $.from_html(`<div><div><!> <!> <!></div> <!></div>`);
function TitleSlide($$anchor, $$props) {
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
      "data-title-slide": true,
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
          role: "display",
          children: ($$anchor3, $$slotProps2) => {
            $.next();
            var text_1 = $.text();
            $.template_effect(() => $.set_text(text_1, $$props.title));
            $.append($$anchor3, text_1);
          },
          $$slots: { default: true }
        });
        var node_2 = $.sibling(node_1, 2);
        {
          var consequent_1 = ($$anchor3) => {
            var p = root();
            var text_2 = $.only_child(p, true);
            $.template_effect(
              ($02) => {
                $.set_class(p, 1, $02);
                $.set_text(text_2, $$props.subtitle);
              },
              [() => $.clsx(slots.lede())]
            );
            $.append($$anchor3, p);
          };
          $.if(node_2, ($$render) => {
            if ($$props.subtitle) $$render(consequent_1);
          });
        }
        $.reset(div_1);
        var node_3 = $.sibling(div_1, 2);
        {
          var consequent_2 = ($$anchor3) => {
            {
              let $02 = $.derived(() => slots.foot());
              Text($$anchor3, {
                "data-slide-presenter": true,
                ink: "muted",
                get class() {
                  return $.get($02);
                },
                children: ($$anchor4, $$slotProps2) => {
                  $.next();
                  var text_3 = $.text();
                  $.template_effect(() => $.set_text(text_3, $$props.presenter));
                  $.append($$anchor4, text_3);
                },
                $$slots: { default: true }
              });
            }
          };
          $.if(node_3, ($$render) => {
            if ($$props.presenter) $$render(consequent_2);
          });
        }
        $.reset(div);
        $.template_effect(
          ($02, $1) => {
            $.set_class(div, 1, $02);
            $.set_class(div_1, 1, $1);
          },
          [
            () => $.clsx(slots.body()),
            () => $.clsx(slots.header({ class: slots.centred() }))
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
  TitleSlide as default
};
