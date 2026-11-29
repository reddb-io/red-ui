import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import VirtualList from "./VirtualList.svelte-component.js";
import { retainedEvents, operationalToneInk } from "./operational.js";
import { operationalView } from "./operational.variants.js";
function EventLog($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $$renderer2.push(`<div data-event-log=""${$.attr_class($.clsx(visual.root({ class: className })))}><div${$.attr_class($.clsx(visual.header()))}><p${$.attr_class($.clsx(visual.title()))}>${$.escape(label)}</p> `);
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
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(following && !suspended ? "Pause following" : `Follow latest${unread ? ` (${unread} new)` : ""}`)}`);
        },
        $$slots: { default: true }
      });
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (retained().discarded) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(visual.text()))}>${$.escape(retained().discarded)} earlier events outside retention</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->`);
    {
      let children = function($$renderer3, event) {
        $$renderer3.push(`<div${$.attr("data-event-id", event.id)}${$.attr_class($.clsx(visual.eventBody()))}><div${$.attr_class($.clsx(visual.eventMeta()))}><time${$.attr("datetime", event.datetime)}>${$.escape(event.time)}</time>`);
        if (event.source) {
          $$renderer3.push(`<!--[0--><span${$.attr("title", event.source)}>${$.escape(event.source)}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div> <p${$.attr_class($.clsx(visual.eventMessage()))}${$.attr("title", event.message)}${$.attr_style("", { color: operationalToneInk(event.tone) })}>${$.escape(event.message)}</p></div>`);
      };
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
  });
}
export {
  EventLog as default
};
