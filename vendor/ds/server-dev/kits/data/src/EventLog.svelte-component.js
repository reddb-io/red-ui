EventLog[$.FILENAME] = "kits/data/src/EventLog.svelte";
import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import VirtualList from "./VirtualList.svelte-component.js";
import { retainedEvents, operationalToneInk } from "./operational.js";
import { operationalView } from "./operational.variants.js";
function EventLog($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        events,
        limit = 200,
        query = "",
        following = false,
        onfollowingchange,
        emptyLabel = "No matching events",
        class: className
      } = $$props;
      let host = void 0;
      let suspended = false;
      let unread = 0;
      let previous;
      const retained = $.derived(() => retainedEvents(events, limit, query));
      const visual = operationalView();
      $$renderer2.push(`<div data-event-log=""${$.attr_class($.clsx(visual.root({ class: className })))}>`);
      $.push_element($$renderer2, "div", 66, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(visual.header()))}>`);
      $.push_element($$renderer2, "div", 67, 2);
      $$renderer2.push(`<p${$.attr_class($.clsx(visual.title()))}>`);
      $.push_element($$renderer2, "p", 68, 4);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (onfollowingchange) {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          size: "sm",
          variant: "ghost",
          onclick: () => {
            const next = !(following && !suspended);
            suspended = false;
            unread = 0;
            onfollowingchange?.(next);
          },
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(following && !suspended ? "Pause following" : `Follow latest${unread ? ` (${unread} new)` : ""}`)}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (retained().discarded) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(visual.text()))}>`);
        $.push_element($$renderer2, "p", 83, 26);
        $$renderer2.push(`${$.escape(retained().discarded)} earlier events outside retention</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
      {
        let children = function($$renderer3, event) {
          $.validate_snippet_args($$renderer3);
          $$renderer3.push(`<div${$.attr("data-event-id", event.id)}${$.attr_class($.clsx(visual.eventBody()))}>`);
          $.push_element($$renderer3, "div", 92, 31);
          $$renderer3.push(`<div${$.attr_class($.clsx(visual.eventMeta()))}>`);
          $.push_element($$renderer3, "div", 96, 8);
          $$renderer3.push(`<time${$.attr("datetime", event.datetime)}>`);
          $.push_element($$renderer3, "time", 97, 10);
          $$renderer3.push(`${$.escape(event.time)}</time>`);
          $.pop_element();
          if (event.source) {
            $$renderer3.push(`<!--[0--><span${$.attr("title", event.source)}>`);
            $.push_element($$renderer3, "span", 98, 29);
            $$renderer3.push(`${$.escape(event.source)}</span>`);
            $.pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          $.pop_element();
          $$renderer3.push(` <p${$.attr_class($.clsx(visual.eventMessage()))}${$.attr("title", event.message)}${$.attr_style("", { color: operationalToneInk(event.tone) })}>`);
          $.push_element($$renderer3, "p", 100, 8);
          $$renderer3.push(`${$.escape(event.message)}</p>`);
          $.pop_element();
          $$renderer3.push(`</div>`);
          $.pop_element();
        };
        $.prevent_snippet_stringification(children);
        VirtualList($$renderer2, {
          label,
          items: retained().events,
          rowKey: (event) => event.id,
          rowUnits: 2,
          visibleRows: 6,
          emptyLabel,
          children,
          $$slots: { default: true }
        });
      }
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
    },
    EventLog
  );
}
EventLog.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var EventLog_default = EventLog;
export {
  EventLog_default as default
};
