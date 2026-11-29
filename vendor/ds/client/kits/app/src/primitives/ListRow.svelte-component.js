import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { quietControl, warnDeprecated } from "@reddb-io/design-system/base";
import { DEPRECATED_LIST_ROW_DENSITIES, listRow } from "./list-row.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "href",
  "size",
  "density",
  "selected",
  "leading",
  "trailing",
  "children",
  "class"
]);
var root = $.from_html(`<span><!></span>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<!> <!>`, 1);
var root_3 = $.from_html(`<!> <span><!></span> <!>`, 1);
function ListRow($$anchor, $$props) {
  $.push($$props, true);
  const selected = $.prop($$props, "selected", 3, false), rest = $.rest_props($$props, rest_excludes);
  const tag = $.derived(() => $$props.href !== void 0 ? "a" : $$props.onclick ? "button" : "div");
  const interactive = $.derived(() => $.get(tag) !== "div");
  const native = $.derived(() => $.get(tag) === "a" ? { href: $$props.href } : $.get(tag) === "button" ? { type: "button" } : {});
  const resolvedSize = $.derived(() => $$props.size ?? ($$props.density !== void 0 ? DEPRECATED_LIST_ROW_DENSITIES[$$props.density] : "md"));
  const slots = $.derived(() => listRow({
    size: $.get(resolvedSize),
    interactive: $.get(interactive),
    selected: selected()
  }));
  $.user_effect(() => {
    if ($$props.density !== void 0) {
      warnDeprecated("ListRow", `density="${$$props.density}"`, `size="${DEPRECATED_LIST_ROW_DENSITIES[$$props.density]}"`);
    }
  });
  var fragment = $.comment();
  var node = $.first_child(fragment);
  $.element(node, () => $.get(tag), false, ($$element, $$anchor2) => {
    $.attribute_effect(
      $$element,
      ($0) => ({
        ...rest,
        ...$.get(native),
        class: $0,
        "data-size": $.get(resolvedSize),
        "aria-current": selected() && $.get(tag) === "a" ? "true" : void 0
      }),
      [
        () => $.get(interactive) ? quietControl({
          ink: "inherit",
          selected: selected(),
          class: $.get(slots).root({ class: $$props.class })
        }) : $.get(slots).root({ class: $$props.class })
      ]
    );
    var fragment_1 = root_3();
    var node_1 = $.first_child(fragment_1);
    {
      var consequent = ($$anchor3) => {
        var span = root();
        var node_2 = $.child(span);
        $.snippet(node_2, () => $$props.leading);
        $.reset(span);
        $.template_effect(($0) => $.set_class(span, 1, $0), [() => $.clsx($.get(slots).leading())]);
        $.append($$anchor3, span);
      };
      $.if(node_1, ($$render) => {
        if ($$props.leading) $$render(consequent);
      });
    }
    var span_1 = $.sibling(node_1, 2);
    var node_3 = $.child(span_1);
    {
      var consequent_1 = ($$anchor3) => {
        var fragment_2 = $.comment();
        var node_4 = $.first_child(fragment_2);
        $.snippet(node_4, () => $$props.children);
        $.append($$anchor3, fragment_2);
      };
      var alternate = ($$anchor3) => {
        var fragment_3 = root_2();
        var node_5 = $.first_child(fragment_3);
        {
          var consequent_2 = ($$anchor4) => {
            var span_2 = root_1();
            var text = $.only_child(span_2, true);
            $.template_effect(
              ($0) => {
                $.set_class(span_2, 1, $0);
                $.set_text(text, $$props.title);
              },
              [() => $.clsx($.get(slots).title())]
            );
            $.append($$anchor4, span_2);
          };
          $.if(node_5, ($$render) => {
            if ($$props.title) $$render(consequent_2);
          });
        }
        var node_6 = $.sibling(node_5, 2);
        {
          var consequent_3 = ($$anchor4) => {
            var span_3 = root_1();
            var text_1 = $.only_child(span_3, true);
            $.template_effect(
              ($0) => {
                $.set_class(span_3, 1, $0);
                $.set_text(text_1, $$props.description);
              },
              [() => $.clsx($.get(slots).description())]
            );
            $.append($$anchor4, span_3);
          };
          $.if(node_6, ($$render) => {
            if ($$props.description) $$render(consequent_3);
          });
        }
        $.append($$anchor3, fragment_3);
      };
      $.if(node_3, ($$render) => {
        if ($$props.children) $$render(consequent_1);
        else $$render(alternate, -1);
      });
    }
    $.reset(span_1);
    var node_7 = $.sibling(span_1, 2);
    {
      var consequent_4 = ($$anchor3) => {
        var span_4 = root();
        var node_8 = $.child(span_4);
        $.snippet(node_8, () => $$props.trailing);
        $.reset(span_4);
        $.template_effect(($0) => $.set_class(span_4, 1, $0), [() => $.clsx($.get(slots).trailing())]);
        $.append($$anchor3, span_4);
      };
      $.if(node_7, ($$render) => {
        if ($$props.trailing) $$render(consequent_4);
      });
    }
    $.template_effect(($0) => $.set_class(span_1, 1, $0), [() => $.clsx($.get(slots).text())]);
    $.append($$anchor2, fragment_1);
  });
  $.append($$anchor, fragment);
  $.pop();
}
export {
  ListRow as default
};
