import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { untrack } from "svelte";
import { Button } from "@reddb-io/design-system/base";
import VirtualList from "./VirtualList.svelte-component.js";
import { retainedEvents, followEvents, operationalToneInk } from "./operational.js";
import { operationalView } from "./operational.variants.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<span> </span>`);
var root_2 = $.from_html(`<div><div><time> </time><!></div> <p> </p></div>`);
var root_3 = $.from_html(`<div data-event-log=""><div><p> </p> <!></div> <!><!></div>`);
function EventLog($$anchor, $$props) {
  $.push($$props, true);
  let limit = $.prop($$props, "limit", 3, 200), query = $.prop($$props, "query", 3, ""), following = $.prop($$props, "following", 3, false), emptyLabel = $.prop($$props, "emptyLabel", 3, "No matching events");
  let host = $.state(void 0);
  let suspended = $.state(false);
  let unread = $.state(0);
  let previous;
  const retained = $.derived(() => retainedEvents($$props.events, limit(), query()));
  $.user_effect(() => {
    const list = $.get(host)?.querySelector("[data-virtual-list]");
    if (!list) return;
    const controller = followEvents(list, () => {
      $.set(suspended, true);
      $$props.onfollowingchange?.(false);
    });
    const enabled = following() && !untrack(() => $.get(suspended));
    controller.update(enabled);
    return () => controller.destroy();
  });
  $.user_effect(() => {
    const last = $$props.events.at(-1)?.id, follow = following();
    untrack(() => {
      if (follow && !$.get(suspended)) $.set(unread, 0);
      else if (previous && last !== previous) {
        const at = $$props.events.findIndex((e) => e.id === previous);
        $.set(unread, $.get(unread) + (at < 0 ? $$props.events.length : $$props.events.length - at - 1));
      }
      previous = last;
    });
    if ($.get(host) && follow && !$.get(suspended)) {
      const list = $.get(host).querySelector("[data-virtual-list]");
      if (list) list.scrollTop = list.scrollHeight;
    }
  });
  const visual = operationalView();
  var div = root_3();
  var div_1 = $.child(div);
  var p = $.child(div_1);
  var text = $.only_child(p, true);
  var node = $.sibling(p, 2);
  {
    var consequent = ($$anchor2) => {
      Button($$anchor2, {
        size: "sm",
        variant: "ghost",
        onclick: () => {
          const next = !(following() && !$.get(suspended));
          $.set(suspended, false);
          $.set(unread, 0);
          $$props.onfollowingchange?.(next);
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_1 = $.text();
          $.template_effect(() => $.set_text(text_1, following() && !$.get(suspended) ? "Pause following" : `Follow latest${$.get(unread) ? ` (${$.get(unread)} new)` : ""}`));
          $.append($$anchor3, text_1);
        },
        $$slots: { default: true }
      });
    };
    $.if(node, ($$render) => {
      if ($$props.onfollowingchange) $$render(consequent);
    });
  }
  $.reset(div_1);
  var node_1 = $.sibling(div_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root();
      var text_2 = $.only_child(p_1);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_2, `${$.get(retained).discarded ?? ""} earlier events outside retention`);
        },
        [() => $.clsx(visual.text())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_1, ($$render) => {
      if ($.get(retained).discarded) $$render(consequent_1);
    });
  }
  var node_2 = $.sibling(node_1);
  {
    const children = ($$anchor2, event = $.noop) => {
      var div_2 = root_2();
      var div_3 = $.child(div_2);
      var time = $.child(div_3);
      var text_3 = $.only_child(time, true);
      var node_3 = $.sibling(time);
      {
        var consequent_2 = ($$anchor3) => {
          var span = root_1();
          var text_4 = $.only_child(span, true);
          $.template_effect(() => {
            $.set_attribute(span, "title", event().source);
            $.set_text(text_4, event().source);
          });
          $.append($$anchor3, span);
        };
        $.if(node_3, ($$render) => {
          if (event().source) $$render(consequent_2);
        });
      }
      $.reset(div_3);
      var p_2 = $.sibling(div_3, 2);
      let styles;
      var text_5 = $.only_child(p_2, true);
      $.reset(div_2);
      $.template_effect(
        ($0, $1, $2, $3) => {
          $.set_attribute(div_2, "data-event-id", event().id);
          $.set_class(div_2, 1, $0);
          $.set_class(div_3, 1, $1);
          $.set_attribute(time, "datetime", event().datetime);
          $.set_text(text_3, event().time);
          $.set_class(p_2, 1, $2);
          $.set_attribute(p_2, "title", event().message);
          styles = $.set_style(p_2, "", styles, { color: $3 });
          $.set_text(text_5, event().message);
        },
        [
          () => $.clsx(visual.eventBody()),
          () => $.clsx(visual.eventMeta()),
          () => $.clsx(visual.eventMessage()),
          () => operationalToneInk(event().tone)
        ]
      );
      $.append($$anchor2, div_2);
    };
    VirtualList(node_2, {
      get label() {
        return $$props.label;
      },
      get items() {
        return $.get(retained).events;
      },
      rowKey: (event) => event.id,
      rowUnits: 2,
      visibleRows: 6,
      get emptyLabel() {
        return emptyLabel();
      },
      children,
      $$slots: { default: true }
    });
  }
  $.reset(div);
  $.bind_this(div, ($$value) => $.set(host, $$value), () => $.get(host));
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(div, 1, $0);
      $.set_class(div_1, 1, $1);
      $.set_class(p, 1, $2);
      $.set_text(text, $$props.label);
    },
    [
      () => $.clsx(visual.root({ class: $$props.class })),
      () => $.clsx(visual.header()),
      () => $.clsx(visual.title())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  EventLog as default
};
