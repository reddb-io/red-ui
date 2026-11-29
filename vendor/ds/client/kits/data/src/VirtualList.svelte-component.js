import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { tick } from "svelte";
import { virtualRange, virtualKeys } from "./virtual-list.js";
import { virtualList } from "./virtual-list.variants.js";
var root_1 = $.from_html(`<li role="presentation" aria-hidden="true"></li>`);
var root_2 = $.from_html(`<!> <li><!></li>`, 1);
var root_3 = $.from_html(`<ul><!> <!></ul>`);
var root_4 = $.from_html(`<p> </p>`);
var root_5 = $.from_html(`<div data-virtual-list="" role="region" tabindex="0"><span aria-hidden="true"></span> <!></div>`);
function VirtualList($$anchor, $$props) {
  $.push($$props, true);
  let rowUnits = $.prop($$props, "rowUnits", 3, 2), visibleRows = $.prop($$props, "visibleRows", 3, 6), overscan = $.prop($$props, "overscan", 3, 2), emptyLabel = $.prop($$props, "emptyLabel", 3, "No items.");
  const styles = virtualList();
  let root = $.state(void 0);
  let unit = $.state(0);
  let top = $.state(0);
  let focused = $.state(void 0);
  const keys = $.derived(() => virtualKeys($$props.items, $$props.rowKey, rowUnits(), visibleRows()));
  const height = $.derived(() => ($.get(unit) || 32) * rowUnits());
  const range = $.derived(() => virtualRange($$props.items.length, $.get(height), $.get(height) * visibleRows(), $.get(top), overscan()));
  const indices = $.derived(() => {
    const result = Array.from({ length: $.get(range).end - $.get(range).start }, (_, i) => $.get(range).start + i);
    const pinned = $.get(focused) === void 0 ? -1 : $.get(keys).indexOf($.get(focused));
    if (pinned >= 0 && !result.includes(pinned)) result.push(pinned);
    return result.sort((a, b) => a - b);
  });
  $.user_effect(() => {
    if ($.get(root) && Math.abs($.get(root).scrollTop - $.get(range).top) > 1) $.get(root).scrollTop = $.get(range).top;
    if ($.get(focused) !== void 0 && !$.get(keys).includes($.get(focused))) {
      $.set(focused, void 0);
      void tick().then(() => $.get(root)?.focus());
    }
  });
  const rowHeight = $.derived(() => `calc(var(--reddb-spatial-control-height-md) * ${rowUnits()})`);
  var div = root_5();
  let styles_1;
  var span = $.child(div);
  var node = $.sibling(span, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var ul = root_3();
      var node_1 = $.child(ul);
      $.each(node_1, 17, () => $.get(indices), (index) => $.get(keys)[index], ($$anchor3, index) => {
        const previous = $.derived(() => $.get(indices).indexOf($.get(index)) === 0 ? -1 : $.get(indices)[$.get(indices).indexOf($.get(index)) - 1]);
        var fragment = root_2();
        var node_2 = $.first_child(fragment);
        {
          var consequent = ($$anchor4) => {
            var li = root_1();
            let styles_2;
            $.template_effect(() => styles_2 = $.set_style(li, "", styles_2, {
              height: `calc(${$.get(rowHeight)} * ${$.get(index) - $.get(previous) - 1})`
            }));
            $.append($$anchor4, li);
          };
          $.if(node_2, ($$render) => {
            if ($.get(index) > $.get(previous) + 1) $$render(consequent);
          });
        }
        var li_1 = $.sibling(node_2, 2);
        let styles_3;
        var node_3 = $.child(li_1);
        $.snippet(node_3, () => $$props.children, () => $$props.items[$.get(index)], () => $.get(index));
        $.reset(li_1);
        $.template_effect(
          ($0) => {
            $.set_class(li_1, 1, $0);
            $.set_attribute(li_1, "aria-posinset", $.get(index) + 1);
            $.set_attribute(li_1, "aria-setsize", $$props.items.length);
            $.set_attribute(li_1, "data-virtual-key", $.get(keys)[$.get(index)]);
            styles_3 = $.set_style(li_1, "", styles_3, { height: $.get(rowHeight) });
          },
          [() => $.clsx(styles.row())]
        );
        $.append($$anchor3, fragment);
      });
      var node_4 = $.sibling(node_1, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var li_2 = root_1();
          let styles_4;
          $.template_effect(($0) => styles_4 = $.set_style(li_2, "", styles_4, { height: $0 }), [
            () => `calc(${$.get(rowHeight)} * ${$$props.items.length - ($.get(indices).at(-1) ?? -1) - 1})`
          ]);
          $.append($$anchor3, li_2);
        };
        var d = $.derived(() => ($.get(indices).at(-1) ?? -1) < $$props.items.length - 1);
        $.if(node_4, ($$render) => {
          if ($.get(d)) $$render(consequent_1);
        });
      }
      $.reset(ul);
      $.template_effect(
        ($0) => {
          $.set_class(ul, 1, $0);
          $.set_attribute(ul, "aria-label", $$props.label);
        },
        [() => $.clsx(styles.list())]
      );
      $.append($$anchor2, ul);
    };
    var alternate = ($$anchor2) => {
      var p = root_4();
      var text = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_text(text, emptyLabel());
        },
        [() => $.clsx(styles.empty())]
      );
      $.append($$anchor2, p);
    };
    $.if(node, ($$render) => {
      if ($$props.items.length) $$render(consequent_2);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(root, $$value), () => $.get(root));
  $.template_effect(
    ($0, $1) => {
      $.set_class(div, 1, $0);
      $.set_attribute(div, "aria-label", $$props.label);
      styles_1 = $.set_style(div, "", styles_1, {
        height: `calc(var(--reddb-spatial-control-height-md) * ${rowUnits() * visibleRows()})`
      });
      $.set_class(span, 1, $1);
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => $.clsx(styles.probe())
    ]
  );
  $.event("scroll", div, (event) => $.set(top, event.currentTarget.scrollTop, true));
  $.delegated("focusin", div, (event) => {
    const row = event.target.closest("[data-virtual-key]");
    $.set(focused, row?.dataset.virtualKey, true);
  });
  $.delegated("focusout", div, (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) $.set(focused, void 0);
  });
  $.bind_element_size(span, "clientHeight", ($$value) => $.set(unit, $$value));
  $.append($$anchor, div);
  $.pop();
}
$.delegate(["focusin", "focusout"]);
export {
  VirtualList as default
};
