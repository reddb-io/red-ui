import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Link from "./Link.svelte-component.js";
import { steps } from "./steps.variants.js";
var root = $.from_html(`<span aria-current="step"><span aria-hidden="true"> </span> <span> </span></span>`);
var root_1 = $.from_html(`<span>Completed</span>`);
var root_2 = $.from_html(`<span aria-hidden="true"> </span> <span> </span> <!>`, 1);
var root_3 = $.from_html(`<span><span aria-hidden="true"> </span> <span> </span> <!></span>`);
var root_4 = $.from_html(`<li><!></li>`);
var root_5 = $.from_html(`<nav data-steps=""><ol></ol></nav>`);
function Steps($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Progress");
  const styles = steps();
  var nav = root_5();
  var ol = $.child(nav);
  $.each(ol, 23, () => $$props.items, (item) => item.id, ($$anchor2, item, index) => {
    var li = root_4();
    var node = $.child(li);
    {
      var consequent = ($$anchor3) => {
        var span = root();
        var span_1 = $.child(span);
        var text = $.only_child(span_1, true);
        var span_2 = $.sibling(span_1, 2);
        var text_1 = $.only_child(span_2, true);
        $.reset(span);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_class(span, 1, $0);
            $.set_class(span_1, 1, $1);
            $.set_text(text, $.get(index) + 1);
            $.set_class(span_2, 1, $2);
            $.set_text(text_1, $.get(item).label);
          },
          [
            () => $.clsx(styles.content()),
            () => $.clsx(styles.marker()),
            () => $.clsx(styles.current())
          ]
        );
        $.append($$anchor3, span);
      };
      var consequent_2 = ($$anchor3) => {
        {
          let $0 = $.derived(() => styles.content());
          Link($$anchor3, {
            get href() {
              return $.get(item).href;
            },
            get class() {
              return $.get($0);
            },
            children: ($$anchor4, $$slotProps) => {
              var fragment_1 = root_2();
              var span_3 = $.first_child(fragment_1);
              var text_2 = $.only_child(span_3, true);
              var span_4 = $.sibling(span_3, 2);
              var text_3 = $.only_child(span_4, true);
              var node_1 = $.sibling(span_4, 2);
              {
                var consequent_1 = ($$anchor5) => {
                  var span_5 = root_1();
                  $.template_effect(($02) => $.set_class(span_5, 1, $02), [() => $.clsx(styles.status())]);
                  $.append($$anchor5, span_5);
                };
                $.if(node_1, ($$render) => {
                  if ($.get(item).state === "complete") $$render(consequent_1);
                });
              }
              $.template_effect(
                ($02) => {
                  $.set_class(span_3, 1, $02);
                  $.set_text(text_2, $.get(item).state === "complete" ? "\u2713" : $.get(index) + 1);
                  $.set_text(text_3, $.get(item).label);
                },
                [() => $.clsx(styles.marker())]
              );
              $.append($$anchor4, fragment_1);
            },
            $$slots: { default: true }
          });
        }
      };
      var alternate = ($$anchor3) => {
        var span_6 = root_3();
        var span_7 = $.child(span_6);
        var text_4 = $.only_child(span_7, true);
        var span_8 = $.sibling(span_7, 2);
        var text_5 = $.only_child(span_8, true);
        var node_2 = $.sibling(span_8, 2);
        {
          var consequent_3 = ($$anchor4) => {
            var span_9 = root_1();
            $.template_effect(($0) => $.set_class(span_9, 1, $0), [() => $.clsx(styles.status())]);
            $.append($$anchor4, span_9);
          };
          $.if(node_2, ($$render) => {
            if ($.get(item).state === "complete") $$render(consequent_3);
          });
        }
        $.reset(span_6);
        $.template_effect(
          ($0, $1) => {
            $.set_class(span_6, 1, $0);
            $.set_class(span_7, 1, $1);
            $.set_text(text_4, $.get(item).state === "complete" ? "\u2713" : $.get(index) + 1);
            $.set_text(text_5, $.get(item).label);
          },
          [
            () => $.clsx(styles.content()),
            () => $.clsx(styles.marker())
          ]
        );
        $.append($$anchor3, span_6);
      };
      $.if(node, ($$render) => {
        if ($.get(item).state === "current") $$render(consequent);
        else if ($.get(item).href !== void 0) $$render(consequent_2, 1);
        else $$render(alternate, -1);
      });
    }
    $.reset(li);
    $.template_effect(
      ($0) => {
        $.set_attribute(li, "data-step-state", $.get(item).state);
        $.set_class(li, 1, $0);
      },
      [() => $.clsx(styles.item())]
    );
    $.append($$anchor2, li);
  });
  $.reset(ol);
  $.reset(nav);
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(nav, "aria-label", label());
      $.set_class(nav, 1, $0);
      $.set_class(ol, 1, $1);
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => $.clsx(styles.list())
    ]
  );
  $.append($$anchor, nav);
  $.pop();
}
export {
  Steps as default
};
