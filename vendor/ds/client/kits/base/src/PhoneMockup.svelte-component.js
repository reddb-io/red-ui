import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import AspectRatio from "./AspectRatio.svelte-component.js";
import { DEFAULT_PHONE_MOCKUP_RATIO, phoneMockup } from "./phone-mockup.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "ratio",
  "class",
  "children"
]);
var root = $.from_html(`<div><div data-phone-mockup-chrome="" aria-hidden="true"><span></span></div> <!></div>`);
function PhoneMockup($$anchor, $$props) {
  $.push($$props, true);
  const ratio = $.prop($$props, "ratio", 3, DEFAULT_PHONE_MOCKUP_RATIO), rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(phoneMockup);
  var div = root();
  $.attribute_effect(
    div,
    ($0) => ({
      ...rest,
      "data-phone-mockup": true,
      role: "presentation",
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var div_1 = $.child(div);
  var span = $.only_child(div_1);
  var node = $.sibling(div_1, 2);
  {
    let $0 = $.derived(() => $.get(styles).viewport());
    AspectRatio(node, {
      "data-phone-mockup-viewport": true,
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
    ($0, $1) => {
      $.set_class(div_1, 1, $0);
      $.set_class(span, 1, $1);
    },
    [
      () => $.clsx($.get(styles).chrome()),
      () => $.clsx($.get(styles).speaker())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  PhoneMockup as default
};
