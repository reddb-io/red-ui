import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import SlideFrame from "./SlideFrame.svelte-component.js";
import Text from "./Text.svelte-component.js";
import { slideLayout } from "./slide-layout.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "quote",
  "attribution",
  "source",
  "label",
  "number",
  "total",
  "surface",
  "class"
]);
var root = $.from_html(`<div><figure data-slide-quote=""><blockquote><p> </p></blockquote> <figcaption><!><!></figcaption></figure></div>`);
function QuoteSlide($$anchor, $$props) {
  $.push($$props, true);
  const surface = $.prop($$props, "surface", 3, "background"), rest = $.rest_props($$props, rest_excludes);
  const slots = slideLayout();
  {
    let $0 = $.derived(() => $$props.label ?? `Quote from ${$$props.attribution}`);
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
      "data-quote-slide": true,
      children: ($$anchor2, $$slotProps) => {
        var div = root();
        var figure = $.child(div);
        var blockquote = $.child(figure);
        var p = $.child(blockquote);
        var text = $.only_child(p);
        $.reset(blockquote);
        var figcaption = $.sibling(blockquote, 2);
        var node = $.child(figcaption);
        Text(node, {
          as: "span",
          children: ($$anchor3, $$slotProps2) => {
            $.next();
            var text_1 = $.text();
            $.template_effect(() => $.set_text(text_1, $$props.attribution));
            $.append($$anchor3, text_1);
          },
          $$slots: { default: true }
        });
        var node_1 = $.sibling(node);
        {
          var consequent = ($$anchor3) => {
            Text($$anchor3, {
              as: "span",
              ink: "muted",
              children: ($$anchor4, $$slotProps2) => {
                $.next();
                var text_2 = $.text();
                $.template_effect(() => $.set_text(text_2, `, ${$$props.source ?? ""}`));
                $.append($$anchor4, text_2);
              },
              $$slots: { default: true }
            });
          };
          $.if(node_1, ($$render) => {
            if ($$props.source) $$render(consequent);
          });
        }
        $.reset(figcaption);
        $.reset(figure);
        $.reset(div);
        $.template_effect(
          ($02, $1, $2) => {
            $.set_class(div, 1, $02);
            $.set_class(figure, 1, $1);
            $.set_class(p, 1, $2);
            $.set_text(text, `\u201C${$$props.quote ?? ""}\u201D`);
          },
          [
            () => $.clsx(slots.body()),
            () => $.clsx(slots.quote()),
            () => $.clsx(slots.quoteText())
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
  QuoteSlide as default
};
