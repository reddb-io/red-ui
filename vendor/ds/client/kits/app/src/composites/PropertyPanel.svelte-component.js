import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { DescriptionList } from "@reddb-io/design-system/base";
import { operational } from "../operational.variants.js";
var root = $.from_html(`<div><!></div>`);
var root_1 = $.from_html(`<p> </p>`);
var root_2 = $.from_html(`<section data-property-panel=""><div><p> </p> <!></div> <!><!></section>`);
function PropertyPanel($$anchor, $$props) {
  $.push($$props, true);
  const s = operational();
  var section = root_2();
  var div = $.child(section);
  var p = $.child(div);
  var text = $.only_child(p, true);
  var node = $.sibling(p, 2);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root();
      var node_1 = $.child(div_1);
      $.snippet(node_1, () => $$props.actions);
      $.reset(div_1);
      $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx(s.actions())]);
      $.append($$anchor2, div_1);
    };
    $.if(node, ($$render) => {
      if ($$props.actions) $$render(consequent);
    });
  }
  $.reset(div);
  var node_2 = $.sibling(div, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root_1();
      var text_1 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_1, $$props.description);
        },
        [() => $.clsx(s.description())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_2, ($$render) => {
      if ($$props.description) $$render(consequent_1);
    });
  }
  var node_3 = $.sibling(node_2);
  {
    let $0 = $.derived(() => s.properties());
    let $1 = $.derived(() => $$props.items.map((item) => ({ term: item.label, detail: String(item.value) })));
    DescriptionList(node_3, {
      gap: "sm",
      get class() {
        return $.get($0);
      },
      get items() {
        return $.get($1);
      }
    });
  }
  $.reset(section);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_attribute(section, "aria-label", $$props.title);
      $.set_class(section, 1, $0);
      $.set_class(div, 1, $1);
      $.set_class(p, 1, $2);
      $.set_text(text, $$props.title);
    },
    [
      () => $.clsx([s.root({ class: $$props.class }), s.body()].join(" ")),
      () => $.clsx(s.header()),
      () => $.clsx(s.title())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  PropertyPanel as default
};
