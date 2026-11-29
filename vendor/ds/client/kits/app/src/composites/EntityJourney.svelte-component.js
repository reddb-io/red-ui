import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { journeyStages } from "../core/entity-journey.js";
import { entityJourney } from "../entity-journey.variants.js";
var root = $.from_html(`<span aria-hidden="true"> </span> <span><span> </span><!><span> </span><span> </span></span>`, 1);
var root_1 = $.from_html(`<button type="button"><!></button>`);
var root_2 = $.from_html(`<div><!></div>`);
var root_3 = $.from_html(`<li><!></li>`);
var root_4 = $.from_html(`<p> </p>`);
var root_5 = $.from_html(`<div data-entity-journey=""><ol></ol> <!></div>`);
function EntityJourney($$anchor, $$props) {
  $.push($$props, true);
  let selected = $.prop($$props, "selected", 3, null), emptyLabel = $.prop($$props, "emptyLabel", 3, "No stages observed");
  const s = entityJourney();
  const stages = $.derived(() => journeyStages($$props.items));
  var div = root_5();
  var ol = $.child(div);
  $.each(ol, 23, () => $.get(stages), (item) => item.id, ($$anchor2, item, index) => {
    var li = root_3();
    {
      const content = ($$anchor3) => {
        var fragment = root();
        var span = $.first_child(fragment);
        var text = $.only_child(span, true);
        var span_1 = $.sibling(span, 2);
        var span_2 = $.child(span_1);
        var text_1 = $.only_child(span_2, true);
        var node = $.sibling(span_2);
        StatusIndicator(node, {
          get label() {
            return $.get(item).stateLabel;
          },
          get tone() {
            return $.get(item).tone;
          }
        });
        var span_3 = $.sibling(node);
        var text_2 = $.only_child(span_3, true);
        var span_4 = $.sibling(span_3);
        var text_3 = $.only_child(span_4, true);
        $.reset(span_1);
        $.template_effect(
          ($0, $1, $2, $3, $4) => {
            $.set_class(span, 1, $0);
            $.set_text(text, $.get(index) + 1);
            $.set_class(span_1, 1, $1);
            $.set_class(span_2, 1, $2);
            $.set_text(text_1, $.get(item).label);
            $.set_class(span_3, 1, $3);
            $.set_text(text_2, $.get(item).description ?? "");
            $.set_class(span_4, 1, $4);
            $.set_text(text_3, $.get(item).elapsed ?? "");
          },
          [
            () => $.clsx(s.marker({ state: $.get(item).state })),
            () => $.clsx(s.body()),
            () => $.clsx(s.label()),
            () => $.clsx(s.note()),
            () => $.clsx(s.elapsed())
          ]
        );
        $.append($$anchor3, fragment);
      };
      var node_1 = $.child(li);
      {
        var consequent = ($$anchor3) => {
          var button = root_1();
          var node_2 = $.child(button);
          content(node_2);
          $.reset(button);
          $.template_effect(
            ($0) => {
              $.set_attribute(button, "aria-pressed", selected() === $.get(item).id);
              $.set_class(button, 1, $0);
            },
            [
              () => $.clsx(quietControl({ ink: "foreground", class: s.item() }))
            ]
          );
          $.delegated("click", button, () => $$props.onselectedchange?.($.get(item).id));
          $.append($$anchor3, button);
        };
        var alternate = ($$anchor3) => {
          var div_1 = root_2();
          var node_3 = $.child(div_1);
          content(node_3);
          $.reset(div_1);
          $.template_effect(($0) => $.set_class(div_1, 1, $0), [() => $.clsx(s.item())]);
          $.append($$anchor3, div_1);
        };
        $.if(node_1, ($$render) => {
          if ($$props.onselectedchange) $$render(consequent);
          else $$render(alternate, -1);
        });
      }
      $.reset(li);
    }
    $.template_effect(
      ($0) => {
        $.set_class(li, 1, $0);
        $.set_attribute(li, "data-journey-stage", $.get(item).id);
        $.set_attribute(li, "data-state", $.get(item).state);
        $.set_attribute(li, "aria-current", $.get(item).state === "current" ? "step" : void 0);
      },
      [() => $.clsx(s.stage())]
    );
    $.append($$anchor2, li);
  });
  $.reset(ol);
  var node_4 = $.sibling(ol, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p = root_4();
      var text_4 = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_text(text_4, emptyLabel());
        },
        [() => $.clsx(s.note())]
      );
      $.append($$anchor2, p);
    };
    $.if(node_4, ($$render) => {
      if (!$.get(stages).length) $$render(consequent_1);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1) => {
      $.set_class(div, 1, $0);
      $.set_attribute(ol, "aria-label", $$props.label);
      $.set_class(ol, 1, $1);
    },
    [
      () => $.clsx(s.root({ class: $$props.class })),
      () => $.clsx(s.list())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["click"]);
export {
  EntityJourney as default
};
