import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { emptyState } from "./empty-state.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "title",
  "description",
  "hint",
  "size",
  "bordered",
  "media",
  "actions",
  "class"
]);
var root = $.from_html(`<div aria-hidden="true"><!></div>`);
var root_1 = $.from_html(`<p> </p>`);
var root_2 = $.from_html(`<code> </code>`);
var root_3 = $.from_html(`<div><!></div>`);
var root_4 = $.from_html(`<div><!> <p> </p> <!> <!> <!></div>`);
function EmptyState($$anchor, $$props) {
  $.push($$props, true);
  const size = $.prop($$props, "size", 3, "md"), bordered = $.prop($$props, "bordered", 3, true), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => emptyState({ size: size(), bordered: bordered() }));
  var div = root_4();
  $.attribute_effect(div, ($0) => ({ ...rest, class: $0 }), [() => $.get(slots).root({ class: $$props.class })]);
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root();
      var node_1 = $.child(div_1);
      $.snippet(node_1, () => $$props.media);
      $.reset(div_1);
      $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx($.get(slots).media())]);
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if ($$props.media) $$render(consequent);
    });
  }
  var p = $.sibling(node, 2);
  var text = $.only_child(p, true);
  var node_2 = $.sibling(p, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root_1();
      var text_1 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_1, $$props.description);
        },
        [() => $.clsx($.get(slots).description())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_2, ($$render) => {
      if ($$props.description) $$render(consequent_1);
    });
  }
  var node_3 = $.sibling(node_2, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var code = root_2();
      var text_2 = $.only_child(code, true);
      $.template_effect(
        ($0) => {
          $.set_class(code, 1, $0);
          $.set_text(text_2, $$props.hint);
        },
        [() => $.clsx($.get(slots).hint())]
      );
      $.append($$anchor2, code);
    };
    $.if(node_3, ($$render) => {
      if ($$props.hint) $$render(consequent_2);
    });
  }
  var node_4 = $.sibling(node_3, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var div_2 = root_3();
      var node_5 = $.child(div_2);
      $.snippet(node_5, () => $$props.actions);
      $.reset(div_2);
      $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx($.get(slots).actions())]);
      $.append($$anchor2, div_2);
    };
    $.if(node_4, ($$render) => {
      if ($$props.actions) $$render(consequent_3);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_class(p, 1, $0);
      $.set_text(text, $$props.title);
    },
    [() => $.clsx($.get(slots).title())]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  EmptyState as default
};
