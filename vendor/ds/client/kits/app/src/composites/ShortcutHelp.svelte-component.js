import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Dialog, Kbd } from "@reddb-io/design-system/base";
import { shortcutGroups } from "../core/shortcut-help.js";
import { shortcutHelp } from "../shortcut-help.variants.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<li><span> </span><span></span></li>`);
var root_2 = $.from_html(`<section><h3> </h3> <!> <ul></ul></section>`);
var root_3 = $.from_html(`<div data-shortcut-help=""><!> <!></div>`);
function ShortcutHelp($$anchor, $$props) {
  $.push($$props, true);
  let open = $.prop($$props, "open", 15, false), emptyLabel = $.prop($$props, "emptyLabel", 3, "No shortcuts available");
  const s = shortcutHelp();
  const visible = $.derived(() => shortcutGroups($$props.groups));
  Dialog($$anchor, {
    get title() {
      return $$props.title;
    },
    get triggerLabel() {
      return $$props.triggerLabel;
    },
    get onopenchange() {
      return $$props.onopenchange;
    },
    get open() {
      return open();
    },
    set open($$value) {
      open($$value);
    },
    children: ($$anchor2, $$slotProps) => {
      var div = root_3();
      var node = $.child(div);
      $.each(node, 17, () => $.get(visible), (group) => group.id, ($$anchor3, group) => {
        var section = root_2();
        var h3 = $.child(section);
        var text = $.only_child(h3, true);
        var node_1 = $.sibling(h3, 2);
        {
          var consequent = ($$anchor4) => {
            var p = root();
            var text_1 = $.only_child(p, true);
            $.template_effect(
              ($0) => {
                $.set_class(p, 1, $0);
                $.set_text(text_1, $.get(group).description);
              },
              [() => $.clsx(s.description())]
            );
            $.append($$anchor4, p);
          };
          $.if(node_1, ($$render) => {
            if ($.get(group).description) $$render(consequent);
          });
        }
        var ul = $.sibling(node_1, 2);
        $.each(ul, 21, () => $.get(group).items, (item) => item.id, ($$anchor4, item) => {
          var li = root_1();
          var span = $.child(li);
          var text_2 = $.only_child(span, true);
          var span_1 = $.sibling(span);
          $.each(span_1, 21, () => $.get(item).keys, $.index, ($$anchor5, key) => {
            {
              let $0 = $.derived(() => [$.get(key)]);
              Kbd($$anchor5, {
                get keys() {
                  return $.get($0);
                },
                size: "sm"
              });
            }
          });
          $.reset(span_1);
          $.reset(li);
          $.template_effect(
            ($0, $1, $2) => {
              $.set_class(li, 1, $0);
              $.set_class(span, 1, $1);
              $.set_text(text_2, $.get(item).label);
              $.set_class(span_1, 1, $2);
            },
            [
              () => $.clsx(s.item()),
              () => $.clsx(s.name()),
              () => $.clsx(s.keys())
            ]
          );
          $.append($$anchor4, li);
        });
        $.reset(ul);
        $.reset(section);
        $.template_effect(
          ($0, $1, $2) => {
            $.set_class(section, 1, $0);
            $.set_attribute(section, "aria-label", $.get(group).label);
            $.set_class(h3, 1, $1);
            $.set_text(text, $.get(group).label);
            $.set_class(ul, 1, $2);
          },
          [
            () => $.clsx(s.group()),
            () => $.clsx(s.title()),
            () => $.clsx(s.list())
          ]
        );
        $.append($$anchor3, section);
      });
      var node_2 = $.sibling(node, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var p_1 = root();
          var text_3 = $.only_child(p_1, true);
          $.template_effect(
            ($0) => {
              $.set_class(p_1, 1, $0);
              $.set_text(text_3, emptyLabel());
            },
            [() => $.clsx(s.description())]
          );
          $.append($$anchor3, p_1);
        };
        $.if(node_2, ($$render) => {
          if (!$.get(visible).length) $$render(consequent_1);
        });
      }
      $.reset(div);
      $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(s.root({ class: $$props.class }))]);
      $.append($$anchor2, div);
    },
    $$slots: { default: true }
  });
  $.pop();
}
export {
  ShortcutHelp as default
};
