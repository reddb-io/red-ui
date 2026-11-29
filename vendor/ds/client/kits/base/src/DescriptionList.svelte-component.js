import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { descriptionList } from "./description-list.variants.js";
var rest_excludes = /* @__PURE__ */ new Set(["$$slots", "$$events", "$$legacy", "items", "gap", "class"]);
var root = $.from_html(`<div data-description-item=""><dt><!></dt> <dd><!></dd></div>`);
var root_1 = $.from_html(`<dl></dl>`);
function DescriptionList($$anchor, $$props) {
  $.push($$props, true);
  let items = $.prop($$props, "items", 19, () => []), gap = $.prop($$props, "gap", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(() => descriptionList({ gap: gap() }));
  var dl = root_1();
  $.attribute_effect(dl, ($0) => ({ ...rest, "data-description-list": true, class: $0 }), [() => $.get(slots).root({ class: $$props.class })]);
  $.each(dl, 21, items, $.index, ($$anchor2, item) => {
    var div = root();
    var dt = $.child(div);
    var node = $.child(dt);
    {
      var consequent = ($$anchor3) => {
        var text = $.text();
        $.template_effect(() => $.set_text(text, $.get(item).term));
        $.append($$anchor3, text);
      };
      var alternate = ($$anchor3) => {
        var fragment_1 = $.comment();
        var node_1 = $.first_child(fragment_1);
        $.snippet(node_1, () => $.get(item).term);
        $.append($$anchor3, fragment_1);
      };
      $.if(node, ($$render) => {
        if (typeof $.get(item).term === "string") $$render(consequent);
        else $$render(alternate, -1);
      });
    }
    $.reset(dt);
    var dd = $.sibling(dt, 2);
    var node_2 = $.child(dd);
    {
      var consequent_1 = ($$anchor3) => {
        var text_1 = $.text();
        $.template_effect(() => $.set_text(text_1, $.get(item).detail));
        $.append($$anchor3, text_1);
      };
      var alternate_1 = ($$anchor3) => {
        var fragment_3 = $.comment();
        var node_3 = $.first_child(fragment_3);
        $.snippet(node_3, () => $.get(item).detail);
        $.append($$anchor3, fragment_3);
      };
      $.if(node_2, ($$render) => {
        if (typeof $.get(item).detail === "string") $$render(consequent_1);
        else $$render(alternate_1, -1);
      });
    }
    $.reset(dd);
    $.reset(div);
    $.template_effect(
      ($0, $1, $2) => {
        $.set_class(div, 1, $0);
        $.set_class(dt, 1, $1);
        $.set_class(dd, 1, $2);
      },
      [
        () => $.clsx($.get(slots).item()),
        () => $.clsx($.get(slots).term()),
        () => $.clsx($.get(slots).detail())
      ]
    );
    $.append($$anchor2, div);
  });
  $.reset(dl);
  $.append($$anchor, dl);
  $.pop();
}
export {
  DescriptionList as default
};
