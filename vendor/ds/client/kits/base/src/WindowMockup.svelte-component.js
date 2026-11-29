import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { DEFAULT_WINDOW_MOCKUP_RATIO, windowMockup } from "./window-mockup.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "ratio",
  "class",
  "children"
]);
var root = $.from_html(`<div><div data-window-mockup-chrome="" aria-hidden="true"><span><span></span> <span></span> <span></span></span> <span> </span> <span></span></div> <!></div>`);
function WindowMockup($$anchor, $$props) {
  $.push($$props, true);
  const ratio = $.prop($$props, "ratio", 3, DEFAULT_WINDOW_MOCKUP_RATIO), rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(windowMockup);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-window-mockup": true,
      role: "presentation",
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var div_1 = $.child(div);
  var span = $.child(div_1);
  var span_1 = $.child(span);
  var span_2 = $.sibling(span_1, 2);
  var span_3 = $.sibling(span_2, 2);
  $.reset(span);
  var span_4 = $.sibling(span, 2);
  var text = $.only_child(span_4, true);
  var span_5 = $.sibling(span_4, 2);
  $.reset(div_1);
  var node = $.sibling(div_1, 2);
  {
    let $0 = $.derived(() => $.get(styles).viewport());
    AspectRatio(node, {
      "data-window-mockup-viewport": true,
      get ratio() {
        return ratio();
      },
      get class() {
        return $.get($0);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment = $.comment();
        var node_1 = $.first_child(fragment);
        $.snippet(node_1, () => $$props.children);
        $.append($$anchor2, fragment);
      },
      $$slots: { default: true }
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2, $3, $4, $5, $6) => {
      $.set_class(div_1, 1, $0);
      $.set_class(span, 1, $1);
      $.set_class(span_1, 1, $2);
      $.set_class(span_2, 1, $3);
      $.set_class(span_3, 1, $4);
      $.set_class(span_4, 1, $5);
      $.set_text(text, $$props.title ?? "");
      $.set_class(span_5, 1, $6);
    },
    [
      () => $.clsx($.get(styles).chrome()),
      () => $.clsx($.get(styles).controls()),
      () => $.clsx($.get(styles).control()),
      () => $.clsx($.get(styles).control()),
      () => $.clsx($.get(styles).control()),
      () => $.clsx($.get(styles).title()),
      () => $.clsx($.get(styles).balance())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  WindowMockup as default
};
