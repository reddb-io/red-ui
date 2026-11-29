import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { sectionHeading } from "./section-heading.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "titleId",
  "level",
  "size",
  "rule",
  "leading",
  "actions",
  "class"
]);
var root = $.from_html(`<p data-section-heading-description=""> </p>`);
var root_1 = $.from_html(`<div><!> <!></div>`);
var root_2 = $.from_html(`<div><span aria-hidden="true"><!></span><!></div>`);
var root_3 = $.from_html(`<div><!></div>`);
function SectionHeading($$anchor, $$props) {
  $.push($$props, true);
  const level = $.prop($$props, "level", 3, 2), size = $.prop($$props, "size", 3, "md"), rule = $.prop($$props, "rule", 3, true), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => sectionHeading({ size: size(), rule: rule() }));
  var div = root_1();
  $.attribute_effect(div, ($0) => ({ ...rest, "data-section-heading": true, class: $0 }), [() => $.get(slots).root({ class: $$props.class })]);
  {
    const headingText = ($$anchor2) => {
      var div_1 = root_1();
      var node = $.child(div_1);
      $.element(node, () => `h${level()}`, false, ($$element, $$anchor3) => {
        $.attribute_effect(
          $$element,
          ($0) => ({
            id: $$props.titleId,
            "data-section-heading-title": true,
            class: $0
          }),
          [() => $.get(slots).title()]
        );
        var text = $.text();
        $.template_effect(() => $.set_text(text, $$props.title));
        $.append($$anchor3, text);
      });
      var node_1 = $.sibling(node, 2);
      {
        var consequent = ($$anchor3) => {
          var p = root();
          var text_1 = $.only_child(p, true);
          $.template_effect(
            ($0) => {
              $.set_class(p, 1, $0);
              $.set_text(text_1, $$props.description);
            },
            [() => $.clsx($.get(slots).description())]
          );
          $.append($$anchor3, p);
        };
        $.if(node_1, ($$render) => {
          if ($$props.description) $$render(consequent);
        });
      }
      $.reset(div_1);
      $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx($.get(slots).text())]);
      $.append($$anchor2, div_1);
    };
    var node_2 = $.child(div);
    {
      var consequent_1 = ($$anchor2) => {
        var div_2 = root_2();
        var span = $.child(div_2);
        var node_3 = $.child(span);
        $.snippet(node_3, () => $$props.leading);
        $.reset(span);
        var node_4 = $.sibling(span);
        headingText(node_4);
        $.reset(div_2);
        $.template_effect(
          ($0, $1) => {
            $.set_class(div_2, 1, $0);
            $.set_class(span, 1, $1);
          },
          [
            () => $.clsx($.get(slots).group()),
            () => $.clsx($.get(slots).leading())
          ]
        );
        $.append($$anchor2, div_2);
      };
      var alternate = ($$anchor2) => {
        headingText($$anchor2);
      };
      $.if(node_2, ($$render) => {
        if ($$props.leading) $$render(consequent_1);
        else $$render(alternate, -1);
      });
    }
    var node_5 = $.sibling(node_2, 2);
    {
      var consequent_2 = ($$anchor2) => {
        var div_3 = root_3();
        var node_6 = $.child(div_3);
        $.snippet(node_6, () => $$props.actions);
        $.reset(div_3);
        $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx($.get(slots).actions())]);
        $.append($$anchor2, div_3);
      };
      $.if(node_5, ($$render) => {
        if ($$props.actions) $$render(consequent_2);
      });
    }
    $.reset(div);
  }
  $.append($$anchor, div);
  $.pop();
}
export {
  SectionHeading as default
};
