import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { StatusIndicator, quietControl } from "@reddb-io/design-system/base";
import { uniqueEntities } from "./operational.js";
import { operationalView } from "./operational.variants.js";
var root = $.from_html(`<button type="button"><span> </span><span> </span><!></button>`);
var root_1 = $.from_html(`<div><span> </span><span> </span><!></div>`);
var root_2 = $.from_html(`<li><!></li>`);
var root_3 = $.from_html(`<section data-queue-view=""><p> </p> <ol></ol></section>`);
function QueueView($$anchor, $$props) {
  $.push($$props, true);
  let selected = $.prop($$props, "selected", 3, null), interactive = $.prop($$props, "interactive", 3, false), emptyLabel = $.prop($$props, "emptyLabel", 3, "Empty slot");
  const visual = operationalView();
  var section = root_3();
  var p = $.child(section);
  var text = $.only_child(p, true);
  var ol = $.sibling(p, 2);
  $.each(ol, 21, () => uniqueEntities($$props.slots, "QueueView"), (slot) => slot.id, ($$anchor2, slot) => {
    var li = root_2();
    var node = $.child(li);
    {
      var consequent = ($$anchor3) => {
        var button = root();
        var span = $.child(button);
        var text_1 = $.only_child(span, true);
        var span_1 = $.sibling(span);
        var text_2 = $.only_child(span_1, true);
        var node_1 = $.sibling(span_1);
        StatusIndicator(node_1, {
          get label() {
            return $.get(slot).item.state;
          },
          get tone() {
            return $.get(slot).item.tone;
          }
        });
        $.reset(button);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_class(button, 1, $0);
            $.set_attribute(button, "aria-pressed", selected() === $.get(slot).item.id);
            button.disabled = $.get(slot).item.disabled;
            $.set_class(span, 1, $1);
            $.set_text(text_1, $.get(slot).label);
            $.set_class(span_1, 1, $2);
            $.set_text(text_2, $.get(slot).item.label);
          },
          [
            () => $.clsx(quietControl({
              class: [
                visual.cell(),
                "w-full",
                selected() === $.get(slot).item.id ? visual.selected() : ""
              ].join(" ")
            })),
            () => $.clsx(visual.text()),
            () => $.clsx(visual.title())
          ]
        );
        $.delegated("click", button, () => $$props.onselectedchange?.($.get(slot).item.id));
        $.append($$anchor3, button);
      };
      var alternate = ($$anchor3) => {
        var div = root_1();
        var span_2 = $.child(div);
        var text_3 = $.only_child(span_2, true);
        var span_3 = $.sibling(span_2);
        var text_4 = $.only_child(span_3, true);
        var node_2 = $.sibling(span_3);
        {
          var consequent_1 = ($$anchor4) => {
            StatusIndicator($$anchor4, {
              get label() {
                return $.get(slot).item.state;
              },
              get tone() {
                return $.get(slot).item.tone;
              }
            });
          };
          $.if(node_2, ($$render) => {
            if ($.get(slot).item) $$render(consequent_1);
          });
        }
        $.reset(div);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_class(div, 1, $0);
            $.set_class(span_2, 1, $1);
            $.set_text(text_3, $.get(slot).label);
            $.set_class(span_3, 1, $2);
            $.set_text(text_4, $.get(slot).item?.label ?? emptyLabel());
          },
          [
            () => $.clsx(visual.cell()),
            () => $.clsx(visual.text()),
            () => $.clsx(visual.title())
          ]
        );
        $.append($$anchor3, div);
      };
      $.if(node, ($$render) => {
        if (interactive() && $.get(slot).item) $$render(consequent);
        else $$render(alternate, -1);
      });
    }
    $.reset(li);
    $.template_effect(
      ($0) => {
        $.set_class(li, 1, $0);
        $.set_attribute(li, "data-slot-id", $.get(slot).id);
      },
      [() => $.clsx(visual.queueSlot())]
    );
    $.append($$anchor2, li);
  });
  $.reset(ol);
  $.reset(section);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(p, 1, $1);
      $.set_text(text, $$props.label);
      $.set_class(ol, 1, $2);
    },
    [
      () => $.clsx(visual.root({ class: $$props.class })),
      () => $.clsx(visual.title()),
      () => $.clsx(visual.queue())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  QueueView as default
};
