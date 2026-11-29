import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import Link from "./Link.svelte-component.js";
import { timeline } from "./timeline.variants.js";
var rest_excludes = /* @__PURE__ */ new Set(["$$slots", "$$events", "$$legacy", "items", "label", "class"]);
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<p> </p>`);
var root_2 = $.from_html(`<li data-timeline-item=""><span aria-hidden="true"></span> <span><time> </time> <!> <!></span></li>`);
var root_3 = $.from_html(`<ol></ol>`);
function Timeline($$anchor, $$props) {
  $.push($$props, true);
  let label = $.prop($$props, "label", 3, "Timeline"), rest = $.rest_props($$props, rest_excludes);
  const slots = $.derived(timeline);
  var ol = root_3();
  $.attribute_effect(
    ol,
    ($0) => ({
      ...rest,
      "data-timeline": true,
      "aria-label": label(),
      class: $0
    }),
    [() => $.get(slots).root({ class: $$props.class })]
  );
  $.each(ol, 21, () => $$props.items, (item) => item.id, ($$anchor2, item) => {
    var li = root_2();
    var span = $.child(li);
    var span_1 = $.sibling(span, 2);
    var time = $.child(span_1);
    var text = $.only_child(time, true);
    var node = $.sibling(time, 2);
    {
      var consequent = ($$anchor3) => {
        {
          let $0 = $.derived(() => $.get(slots).title());
          Link($$anchor3, {
            get href() {
              return $.get(item).href;
            },
            get class() {
              return $.get($0);
            },
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_1 = $.text();
              $.template_effect(() => $.set_text(text_1, $.get(item).title));
              $.append($$anchor4, text_1);
            },
            $$slots: { default: true }
          });
        }
      };
      var alternate = ($$anchor3) => {
        var span_2 = root();
        var text_2 = $.only_child(span_2, true);
        $.template_effect(
          ($0) => {
            $.set_class(span_2, 1, $0);
            $.set_text(text_2, $.get(item).title);
          },
          [() => $.clsx($.get(slots).title())]
        );
        $.append($$anchor3, span_2);
      };
      $.if(node, ($$render) => {
        if ($.get(item).href !== void 0) $$render(consequent);
        else $$render(alternate, -1);
      });
    }
    var node_1 = $.sibling(node, 2);
    {
      var consequent_1 = ($$anchor3) => {
        var p = root_1();
        var text_3 = $.only_child(p, true);
        $.template_effect(
          ($0) => {
            $.set_class(p, 1, $0);
            $.set_text(text_3, $.get(item).description);
          },
          [() => $.clsx($.get(slots).description())]
        );
        $.append($$anchor3, p);
      };
      $.if(node_1, ($$render) => {
        if ($.get(item).description !== void 0) $$render(consequent_1);
      });
    }
    $.reset(span_1);
    $.reset(li);
    $.template_effect(
      ($0, $1, $2, $3) => {
        $.set_class(li, 1, $0);
        $.set_class(span, 1, $1);
        $.set_class(span_1, 1, $2);
        $.set_attribute(time, "datetime", $.get(item).datetime);
        $.set_class(time, 1, $3);
        $.set_text(text, $.get(item).time);
      },
      [
        () => $.clsx($.get(slots).item()),
        () => $.clsx($.get(slots).marker()),
        () => $.clsx($.get(slots).content()),
        () => $.clsx($.get(slots).time())
      ]
    );
    $.append($$anchor2, li);
  });
  $.reset(ol);
  $.append($$anchor, ol);
  $.pop();
}
export {
  Timeline as default
};
