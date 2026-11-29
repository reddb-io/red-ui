import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import { activityTimelineModel } from "./activity-timeline.js";
import { activityTimeline } from "./activity-timeline.variants.js";
function ActivityTimeline($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      rows,
      domain,
      formatTime = String,
      endLabel = "Scroll to end",
      class: className = ""
    } = $$props;
    let viewport;
    const model = $.derived(() => activityTimelineModel(rows, domain));
    const styles = activityTimeline();
    $$renderer2.push(`<section data-activity-timeline=""${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: className })))}><div${$.attr_class($.clsx(styles.scroll()))} tabindex="0" role="region"${$.attr("aria-label", `${label} timeline`)}><ol${$.attr_class($.clsx(styles.rows()))}><!--[-->`);
    const each_array = $.ensure_array_like(model().rows);
    for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
      let row = each_array[$$index_2];
      $$renderer2.push(`<li${$.attr_class($.clsx(styles.row()))}><div${$.attr_class($.clsx(styles.header()))}><p${$.attr_class($.clsx(styles.title()))}>${$.escape(row.label)}`);
      if (row.context) {
        $$renderer2.push(`<!--[0--><span class="font-regular text-ink-muted"> \xB7 ${$.escape(row.context)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></p>`);
      if (row.value) {
        $$renderer2.push(`<!--[0--><span class="text-body tabular-nums">${$.escape(row.value)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div> <div${$.attr_class($.clsx(styles.header()))}><p${$.attr_class($.clsx(styles.meta()))}>${$.escape(row.summary ?? "")}</p>`);
      if (row.detail) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.meta()))}>${$.escape(row.detail)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div> <div data-activity-track="" aria-hidden="true"${$.attr_class($.clsx(styles.track()))}${$.attr_style("", {
        height: `calc(var(--reddb-spatial-gap-md) * ${Math.max(1, ...row.events.map((event) => event.lane + 1))})`
      })}><!--[-->`);
      const each_array_1 = $.ensure_array_like(row.events);
      for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
        let event = each_array_1[$$index];
        $$renderer2.push(`<span${$.attr("data-activity-event", event.id)}${$.attr_class($.clsx(styles.event()))}${$.attr_style("", {
          left: `${event.left}%`,
          width: event.start === event.end ? "1px" : `${event.width}%`,
          top: `calc(var(--reddb-spatial-gap-md) * ${event.lane})`,
          height: "var(--reddb-spatial-gap-sm)",
          background: `var(--reddb-color-series-${event.series ?? 1})`
        })}></span>`);
      }
      $$renderer2.push(`<!--]--></div> <ul class="sr-only"><!--[-->`);
      const each_array_2 = $.ensure_array_like(row.events);
      for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
        let event = each_array_2[$$index_1];
        $$renderer2.push(`<li>${$.escape(event.label)}: ${$.escape(formatTime(event.start))} \u2013 ${$.escape(formatTime(event.end))}</li>`);
      }
      $$renderer2.push(`<!--]--></ul></li>`);
    }
    $$renderer2.push(`<!--]--></ol></div> <div${$.attr_class($.clsx(styles.action()))}>`);
    Button($$renderer2, {
      variant: "ghost",
      size: "sm",
      onclick: () => viewport?.scrollTo({ left: viewport.scrollWidth }),
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->${$.escape(endLabel)}`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----></div></section>`);
  });
}
export {
  ActivityTimeline as default
};
