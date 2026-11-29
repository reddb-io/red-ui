import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Heading, Stack } from "@reddb-io/design-system/base";
import { pageHeading } from "./page-heading.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "context",
  "actions",
  "class"
]);
var root = $.from_html(`<div data-page-heading-context=""><!></div>`);
var root_1 = $.from_html(`<p> </p>`);
var root_2 = $.from_html(`<!> <!> <!>`, 1);
var root_3 = $.from_html(`<div data-page-heading-actions=""><!></div>`);
var root_4 = $.from_html(`<div><!> <!></div>`);
function PageHeading($$anchor, $$props) {
  $.push($$props, true);
  const rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(pageHeading);
  var div = root_4();
  $.attribute_effect(div, ($0) => ({ ...rest, "data-page-heading": true, class: $0 }), [() => $.get(slots).root({ class: $$props.class })]);
  var node = $.child(div);
  {
    let $0 = $.derived(() => $.get(slots).identity());
    Stack(node, {
      gap: "sm",
      get class() {
        return $.get($0);
      },
      children: ($$anchor2, $$slotProps) => {
        var fragment = root_2();
        var node_1 = $.first_child(fragment);
        {
          var consequent = ($$anchor3) => {
            var div_1 = root();
            var node_2 = $.child(div_1);
            $.snippet(node_2, () => $$props.context);
            $.reset(div_1);
            $.template_effect(($02) => $.set_class(div_1, 1, $02), [() => $.clsx($.get(slots).context())]);
            $.append($$anchor3, div_1);
          };
          $.if(node_1, ($$render) => {
            if ($$props.context) $$render(consequent);
          });
        }
        var node_3 = $.sibling(node_1, 2);
        {
          let $02 = $.derived(() => $.get(slots).title());
          Heading(node_3, {
            level: 1,
            role: "title",
            get class() {
              return $.get($02);
            },
            children: ($$anchor3, $$slotProps2) => {
              $.next();
              var text = $.text();
              $.template_effect(() => $.set_text(text, $$props.title));
              $.append($$anchor3, text);
            },
            $$slots: { default: true }
          });
        }
        var node_4 = $.sibling(node_3, 2);
        {
          var consequent_1 = ($$anchor3) => {
            var p = root_1();
            var text_1 = $.only_child(p, true);
            $.template_effect(
              ($02) => {
                $.set_class(p, 1, $02);
                $.set_text(text_1, $$props.description);
              },
              [() => $.clsx($.get(slots).description())]
            );
            $.append($$anchor3, p);
          };
          $.if(node_4, ($$render) => {
            if ($$props.description) $$render(consequent_1);
          });
        }
        $.append($$anchor2, fragment);
      },
      $$slots: { default: true }
    });
  }
  var node_5 = $.sibling(node, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var div_2 = root_3();
      var node_6 = $.child(div_2);
      $.snippet(node_6, () => $$props.actions);
      $.reset(div_2);
      $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx($.get(slots).actions())]);
      $.append($$anchor2, div_2);
    };
    $.if(node_5, ($$render) => {
      if ($$props.actions) $$render(consequent_2);
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  PageHeading as default
};
