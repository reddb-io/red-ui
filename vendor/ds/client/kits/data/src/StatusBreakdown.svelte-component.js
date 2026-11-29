import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { quietControl } from "@reddb-io/design-system/base";
import { statusCounts } from "./core/status-breakdown.js";
import { statusBreakdown } from "./status-breakdown.variants.js";
var root = $.from_html(`<span></span>`);
var root_1 = $.from_html(`<span aria-hidden="true"></span><span> </span><span> </span>`, 1);
var root_2 = $.from_html(`<button type="button"><!></button>`);
var root_3 = $.from_html(`<span><!></span>`);
var root_4 = $.from_html(`<li><!></li>`);
var root_5 = $.from_html(`<p> </p>`);
var root_6 = $.from_html(`<section data-status-breakdown=""><p> <span> </span></p> <div aria-hidden="true"></div> <ul></ul> <!></section>`);
function StatusBreakdown($$anchor, $$props) {
  $.push($$props, true);
  let selected = $.prop($$props, "selected", 3, null), interactive = $.prop($$props, "interactive", 3, false), emptyLabel = $.prop($$props, "emptyLabel", 3, "No items");
  const s = statusBreakdown();
  const resolved = $.derived(() => statusCounts($$props.items));
  var section = root_6();
  var p = $.child(section);
  var text = $.child(p, true);
  var span = $.sibling(text);
  var text_1 = $.only_child(span);
  $.reset(p);
  var div = $.sibling(p, 2);
  $.each(div, 21, () => $.get(resolved).items.filter((item) => item.count > 0), (item) => item.id, ($$anchor2, item) => {
    var span_1 = root();
    let styles;
    $.template_effect(
      ($0) => {
        $.set_attribute(span_1, "data-status-segment", $.get(item).id);
        $.set_class(span_1, 1, $0);
        styles = $.set_style(span_1, "", styles, {
          width: `${$.get(item).fraction * 100}%`,
          background: $.get(item).paint
        });
      },
      [() => $.clsx(s.segment())]
    );
    $.append($$anchor2, span_1);
  });
  $.reset(div);
  var ul = $.sibling(div, 2);
  $.each(ul, 21, () => $.get(resolved).items, (item) => item.id, ($$anchor2, item) => {
    var li = root_4();
    {
      const content = ($$anchor3) => {
        var fragment = root_1();
        var span_2 = $.first_child(fragment);
        let styles_1;
        var span_3 = $.sibling(span_2);
        var text_2 = $.only_child(span_3, true);
        var span_4 = $.sibling(span_3);
        var text_3 = $.only_child(span_4, true);
        $.template_effect(
          ($0, $1) => {
            $.set_class(span_2, 1, $0);
            styles_1 = $.set_style(span_2, "", styles_1, { background: $.get(item).paint });
            $.set_text(text_2, $.get(item).label);
            $.set_class(span_4, 1, $1);
            $.set_text(text_3, $.get(item).count);
          },
          [() => $.clsx(s.swatch()), () => $.clsx(s.count())]
        );
        $.append($$anchor3, fragment);
      };
      var node = $.child(li);
      {
        var consequent = ($$anchor3) => {
          var button = root_2();
          var node_1 = $.child(button);
          content(node_1);
          $.reset(button);
          $.template_effect(
            ($0) => {
              $.set_attribute(button, "data-status-filter", $.get(item).id);
              $.set_attribute(button, "aria-pressed", selected() === $.get(item).id);
              $.set_class(button, 1, $0);
            },
            [
              () => $.clsx(quietControl({ ink: "foreground", class: s.item() }))
            ]
          );
          $.delegated("click", button, () => $$props.onselectedchange?.(selected() === $.get(item).id ? null : $.get(item).id));
          $.append($$anchor3, button);
        };
        var alternate = ($$anchor3) => {
          var span_5 = root_3();
          var node_2 = $.child(span_5);
          content(node_2);
          $.reset(span_5);
          $.template_effect(($0) => $.set_class(span_5, 1, $0), [() => $.clsx(s.item())]);
          $.append($$anchor3, span_5);
        };
        $.if(node, ($$render) => {
          if (interactive()) $$render(consequent);
          else $$render(alternate, -1);
        });
      }
      $.reset(li);
    }
    $.append($$anchor2, li);
  });
  $.reset(ul);
  var node_3 = $.sibling(ul, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root_5();
      var text_4 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_4, emptyLabel());
        },
        [() => $.clsx(s.empty())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_3, ($$render) => {
      if ($.get(resolved).total === 0) $$render(consequent_1);
    });
  }
  $.reset(section);
  $.template_effect(
    ($0, $1, $2, $3, $4) => {
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(p, 1, $1);
      $.set_text(text, $$props.label);
      $.set_class(span, 1, $2);
      $.set_text(text_1, `${$.get(resolved).total ?? ""} total`);
      $.set_class(div, 1, $3);
      $.set_attribute(ul, "aria-label", `${$$props.label} states`);
      $.set_class(ul, 1, $4);
    },
    [
      () => $.clsx(s.root({ class: $$props.class })),
      () => $.clsx(s.heading()),
      () => $.clsx(s.total()),
      () => $.clsx(s.track()),
      () => $.clsx(s.list())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  StatusBreakdown as default
};
