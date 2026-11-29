import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { quietControl, warnDeprecated } from "@reddb-io/design-system/base";
import { navItem } from "./nav-item.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "href",
  "current",
  "active",
  "disabled",
  "icon",
  "trailing",
  "children",
  "class"
]);
var root = $.from_html(`<span aria-hidden="true"><!></span>`);
var root_1 = $.from_html(`<span><!></span>`);
var root_2 = $.from_html(`<span><!></span> <!> <!>`, 1);
function NavItem($$anchor, $$props) {
  $.push($$props, true);
  const current = $.prop($$props, "current", 3, false), disabled = $.prop($$props, "disabled", 3, false), rest = $.rest_props($$props, rest_excludes);
  const isCurrent = $.derived(() => $$props.active !== void 0 ? $$props.active : current() !== false);
  const token = $.derived(() => typeof current() === "string" ? current() : "page");
  $.user_effect(() => {
    if ($$props.active !== void 0) warnDeprecated("NavItem", "active", "current");
  });
  const tag = $.derived(() => $$props.href !== void 0 ? "a" : "button");
  const native = $.derived(() => $.get(tag) === "a" ? {
    href: disabled() ? void 0 : $$props.href,
    tabindex: disabled() ? -1 : void 0
  } : { type: "button", disabled: disabled() });
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, () => $.get(tag), false, ($$element, $$anchor2) => {
    $.attribute_effect(
      $$element,
      ($0) => ({
        ...rest,
        ...$.get(native),
        "data-nav-item": true,
        class: $0,
        "aria-current": $.get(isCurrent) ? $.get(token) : void 0,
        "aria-disabled": disabled() ? "true" : void 0
      }),
      [
        () => quietControl({
          selected: $.get(isCurrent),
          class: navItem({ current: $.get(isCurrent), disabled: disabled() }).root({ class: $$props.class })
        })
      ]
    );
    var fragment_1 = root_2();
    var span = $.first_child(fragment_1);
    var node_1 = $.child(span);
    {
      var consequent = ($$anchor3) => {
        var fragment_2 = $.comment();
        var node_2 = $.first_child(fragment_2);
        $.snippet(node_2, () => $$props.children);
        $.append($$anchor3, fragment_2);
      };
      var alternate = ($$anchor3) => {
        var text = $.text();
        $.template_effect(() => $.set_text(text, $$props.label ?? ""));
        $.append($$anchor3, text);
      };
      $.if(node_1, ($$render) => {
        if ($$props.children) $$render(consequent);
        else $$render(alternate, -1);
      });
    }
    $.reset(span);
    var node_3 = $.sibling(span, 2);
    {
      var consequent_1 = ($$anchor3) => {
        var span_1 = root();
        var node_4 = $.child(span_1);
        $.snippet(node_4, () => $$props.icon);
        $.reset(span_1);
        $.template_effect(($0) => $.set_class(span_1, 1, $0), [() => $.clsx(navItem().icon())]);
        $.append($$anchor3, span_1);
      };
      $.if(node_3, ($$render) => {
        if ($$props.icon) $$render(consequent_1);
      });
    }
    var node_5 = $.sibling(node_3, 2);
    {
      var consequent_2 = ($$anchor3) => {
        var span_2 = root_1();
        var node_6 = $.child(span_2);
        $.snippet(node_6, () => $$props.trailing);
        $.reset(span_2);
        $.template_effect(($0) => $.set_class(span_2, 1, $0), [() => $.clsx(navItem().trailing())]);
        $.append($$anchor3, span_2);
      };
      $.if(node_5, ($$render) => {
        if ($$props.trailing) $$render(consequent_2);
      });
    }
    $.template_effect(($0) => $.set_class(span, 1, $0), [() => $.clsx(navItem().label())]);
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  NavItem as default
};
