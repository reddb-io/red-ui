import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { slideFrame } from "./slide-frame.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "number",
  "total",
  "surface",
  "class",
  "children"
]);
var root = $.from_html(`<p data-slide-number-label=""><span class="sr-only"> </span> <span aria-hidden="true"> </span></p>`);
var root_1 = $.from_html(`<div><div data-slide-stage=""><div data-slide-safe-area=""><!></div> <!></div></div>`);
function SlideFrame($$anchor, $$props) {
  $.push($$props, true);
  const surface = $.prop($$props, "surface", 3, "background"), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => slideFrame({ surface: surface() }));
  const position = $.derived(() => $$props.total === void 0 ? `Slide ${$$props.number}` : `Slide ${$$props.number} of ${$$props.total}`);
  const glyphs = $.derived(() => $$props.total === void 0 ? `${$$props.number}` : `${$$props.number} / ${$$props.total}`);
  var div = root_1();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      role: "group",
      "aria-roledescription": "slide",
      "aria-label": $$props.label,
      "data-slide-frame": true,
      "data-slide-surface": surface(),
      "data-slide-number": $$props.number,
      "data-slide-total": $$props.total,
      class: $0
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  var div_1 = $.child(div);
  var div_2 = $.child(div_1);
  var node = $.child(div_2);
  $.snippet(node, () => $$props.children ?? $.noop);
  $.reset(div_2);
  var node_1 = $.sibling(div_2, 2);
  {
    var consequent = ($$anchor2) => {
      var p = root();
      var span = $.child(p);
      var text = $.only_child(span, true);
      var span_1 = $.sibling(span, 2);
      var text_1 = $.only_child(span_1, true);
      $.reset(p);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_text(text, $.get(position));
          $.set_text(text_1, $.get(glyphs));
        },
        [() => $.clsx($.get(slots).number())]
      );
      $.append($$anchor2, p);
    };
    $.if(node_1, ($$render) => {
      if ($$props.number !== void 0) $$render(consequent);
    });
  }
  $.reset(div_1);
  $.reset(div);
  $.template_effect(
    ($0, $1) => {
      $.set_class(div_1, 1, $0);
      $.set_class(div_2, 1, $1);
    },
    [
      () => $.clsx($.get(slots).stage()),
      () => $.clsx($.get(slots).safeArea())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  SlideFrame as default
};
