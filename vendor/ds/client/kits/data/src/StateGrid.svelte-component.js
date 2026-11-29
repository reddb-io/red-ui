import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { uniqueEntities, stateCellWidth } from "./operational.js";
import { operationalView } from "./operational.variants.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<button type="button"><span> </span><!><!></button>`);
var root_2 = $.from_html(`<div><span> </span><!><!></div>`);
var root_3 = $.from_html(`<li><!></li>`);
var root_4 = $.from_html(`<ul></ul>`);
var root_5 = $.from_html(`<p> </p>`);
var root_6 = $.from_html(`<div data-state-grid=""><!></div>`);
function StateGrid($$anchor, $$props) {
  $.push($$props, true);
  let cellWidth = $.prop($$props, "cellWidth", 3, 12), selected = $.prop($$props, "selected", 3, null), interactive = $.prop($$props, "interactive", 3, false), emptyLabel = $.prop($$props, "emptyLabel", 3, "No entities");
  const s = operationalView();
  const cells = $.derived(() => uniqueEntities($$props.items, "StateGrid"));
  const width = $.derived(() => stateCellWidth(cellWidth()));
  var div = root_6();
  var node = $.child(div);
  {
    var consequent_3 = ($$anchor2) => {
      var ul = root_4();
      let styles;
      $.each(ul, 21, () => $.get(cells), (item) => item.id, ($$anchor3, item) => {
        var li = root_3();
        var node_1 = $.child(li);
        {
          var consequent_1 = ($$anchor4) => {
            var button = root_1();
            var span = $.child(button);
            var text = $.only_child(span, true);
            var node_2 = $.sibling(span);
            StatusIndicator(node_2, {
              get label() {
                return $.get(item).state;
              },
              get tone() {
                return $.get(item).tone;
              }
            });
            var node_3 = $.sibling(node_2);
            {
              var consequent = ($$anchor5) => {
                var span_1 = root();
                var text_1 = $.only_child(span_1, true);
                $.template_effect(
                  ($0) => {
                    $.set_class(span_1, 1, $0);
                    $.set_text(text_1, $.get(item).description);
                  },
                  [() => $.clsx(s.text())]
                );
                $.append($$anchor5, span_1);
              };
              $.if(node_3, ($$render) => {
                if ($.get(item).description) $$render(consequent);
              });
            }
            $.reset(button);
            $.template_effect(
              ($0, $1) => {
                button.disabled = $.get(item).disabled;
                $.set_attribute(button, "aria-pressed", selected() === $.get(item).id);
                $.set_class(button, 1, $0);
                $.set_class(span, 1, $1);
                $.set_text(text, $.get(item).label);
              },
              [
                () => $.clsx(quietControl({
                  class: [
                    s.cell(),
                    "w-full",
                    selected() === $.get(item).id ? s.selected() : ""
                  ].join(" ")
                })),
                () => $.clsx(s.title())
              ]
            );
            $.delegated("click", button, () => $$props.onselectedchange?.($.get(item).id));
            $.append($$anchor4, button);
          };
          var alternate = ($$anchor4) => {
            var div_1 = root_2();
            var span_2 = $.child(div_1);
            var text_2 = $.only_child(span_2, true);
            var node_4 = $.sibling(span_2);
            StatusIndicator(node_4, {
              get label() {
                return $.get(item).state;
              },
              get tone() {
                return $.get(item).tone;
              }
            });
            var node_5 = $.sibling(node_4);
            {
              var consequent_2 = ($$anchor5) => {
                var span_3 = root();
                var text_3 = $.only_child(span_3, true);
                $.template_effect(
                  ($0) => {
                    $.set_class(span_3, 1, $0);
                    $.set_text(text_3, $.get(item).description);
                  },
                  [() => $.clsx(s.text())]
                );
                $.append($$anchor5, span_3);
              };
              $.if(node_5, ($$render) => {
                if ($.get(item).description) $$render(consequent_2);
              });
            }
            $.reset(div_1);
            $.template_effect(
              ($0, $1) => {
                $.set_class(div_1, 1, $0);
                $.set_class(span_2, 1, $1);
                $.set_text(text_2, $.get(item).label);
              },
              [() => $.clsx(s.cell()), () => $.clsx(s.title())]
            );
            $.append($$anchor4, div_1);
          };
          $.if(node_1, ($$render) => {
            if (interactive()) $$render(consequent_1);
            else $$render(alternate, -1);
          });
        }
        $.reset(li);
        $.template_effect(
          ($0) => {
            $.set_class(li, 1, $0);
            $.set_attribute(li, "data-entity-id", $.get(item).id);
            $.set_attribute(li, "data-state", $.get(item).state);
          },
          [() => $.clsx(s.stateItem())]
        );
        $.append($$anchor3, li);
      });
      $.reset(ul);
      $.template_effect(
        ($0) => {
          $.set_attribute(ul, "aria-label", $$props.label);
          $.set_class(ul, 1, $0);
          styles = $.set_style(ul, "", styles, {
            "grid-template-columns": `repeat(auto-fit, minmax(min(100%, ${$.get(width)}ch), 1fr))`
          });
        },
        [() => $.clsx(s.grid())]
      );
      $.append($$anchor2, ul);
    };
    var alternate_1 = ($$anchor2) => {
      var p = root_5();
      var text_4 = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_attribute(p, "aria-label", $$props.label);
          $.set_class(p, 1, $0);
          $.set_text(text_4, emptyLabel());
        },
        [() => $.clsx(s.text())]
      );
      $.append($$anchor2, p);
    };
    $.if(node, ($$render) => {
      if ($.get(cells).length) $$render(consequent_3);
      else $$render(alternate_1, -1);
    });
  }
  $.reset(div);
  $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(s.root({ class: $$props.class }))]);
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["click"]);
export {
  StateGrid as default
};
