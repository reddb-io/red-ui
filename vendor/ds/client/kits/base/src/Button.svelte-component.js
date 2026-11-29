import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { button, buttonSpinner } from "./button.variants.js";
import { checkButtonName } from "./a11y.js";
import { warnDeprecated } from "./deprecation.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "variant",
  "tone",
  "intent",
  "size",
  "loading",
  "block",
  "disabled",
  "href",
  "type",
  "tabindex",
  "class",
  "children"
]);
var root = $.from_svg(`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-width="3"></circle><path d="M21 12a9 9 0 0 0-9-9" stroke-width="3" stroke-linecap="round"></path></svg>`);
var root_1 = $.from_html(`<!> <!>`, 1);
function Button($$anchor, $$props) {
  $.push($$props, true);
  const variant = $.prop($$props, "variant", 3, "secondary"), size = $.prop($$props, "size", 3, "md"), loading = $.prop($$props, "loading", 3, false), block = $.prop($$props, "block", 3, false), disabled = $.prop($$props, "disabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const resolvedTone = $.derived(() => $$props.tone ?? $$props.intent ?? "neutral");
  $.user_effect(() => {
    if ($$props.intent !== void 0) warnDeprecated("Button", `intent="${$$props.intent}"`, `tone="${$$props.intent}"`);
  });
  let element = $.state(void 0);
  $.user_effect(() => {
    checkButtonName("Button", $.get(element));
  });
  const tag = $.derived(() => $$props.href !== void 0 ? "a" : "button");
  const inert = $.derived(() => disabled() || loading());
  const spinner = $.derived(() => buttonSpinner({ size: size() }));
  const native = $.derived(() => $.get(tag) === "a" ? {
    href: $.get(inert) ? void 0 : $$props.href,
    type: $$props.type,
    tabindex: $.get(inert) ? -1 : $$props.tabindex
  } : {
    type: $$props.type ?? "button",
    disabled: $.get(inert),
    tabindex: $$props.tabindex
  });
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, () => $.get(tag), false, ($$element, $$anchor2) => {
    $.bind_this($$element, ($$value) => $.set(element, $$value, true), () => $.get(element));
    $.attribute_effect(
      $$element,
      ($0) => ({
        ...rest,
        ...$.get(native),
        class: $0,
        "aria-busy": loading() ? "true" : void 0,
        "aria-disabled": $.get(tag) === "a" && $.get(inert) ? "true" : void 0
      }),
      [
        () => button({
          variant: variant(),
          tone: $.get(resolvedTone),
          size: size(),
          block: block(),
          class: $$props.class
        })
      ]
    );
    var fragment_1 = root_1();
    var node_1 = $.first_child(fragment_1);
    {
      var consequent = ($$anchor3) => {
        var svg = root();
        var circle = $.child(svg);
        var path = $.sibling(circle);
        $.reset(svg);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_class(svg, 0, $0);
            $.set_class(circle, 0, $1);
            $.set_class(path, 0, $2);
          },
          [
            () => $.clsx($.get(spinner).root()),
            () => $.clsx($.get(spinner).track()),
            () => $.clsx($.get(spinner).head())
          ]
        );
        $.append($$anchor3, svg);
      };
      $.if(node_1, ($$render) => {
        if (loading()) $$render(consequent);
      });
    }
    var node_2 = $.sibling(node_1, 2);
    $.snippet(node_2, () => $$props.children ?? $.noop);
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  Button as default
};
