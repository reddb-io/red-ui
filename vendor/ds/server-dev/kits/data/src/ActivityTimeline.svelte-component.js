ActivityTimeline[$.FILENAME] = "kits/data/src/ActivityTimeline.svelte";
import * as $ from "svelte/internal/server";
import { Button } from "@reddb-io/design-system/base";
import { activityTimelineModel } from "./activity-timeline.js";
import { activityTimeline } from "./activity-timeline.variants.js";
function ActivityTimeline($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
      $$renderer2.push(`<section data-activity-timeline=""${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 27, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(styles.scroll()))} tabindex="0" role="region"${$.attr("aria-label", `${label} timeline`)}>`);
      $.push_element($$renderer2, "div", 30, 2);
      $$renderer2.push(`<ol${$.attr_class($.clsx(styles.rows()))}>`);
      $.push_element($$renderer2, "ol", 31, 4);
      $$renderer2.push(`<!--[-->`);
      const each_array = $.ensure_array_like(model().rows);
      for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
        let row = each_array[$$index_2];
        $$renderer2.push(`<li${$.attr_class($.clsx(styles.row()))}>`);
        $.push_element($$renderer2, "li", 33, 8);
        $$renderer2.push(`<div${$.attr_class($.clsx(styles.header()))}>`);
        $.push_element($$renderer2, "div", 34, 10);
        $$renderer2.push(`<p${$.attr_class($.clsx(styles.title()))}>`);
        $.push_element($$renderer2, "p", 34, 39);
        $$renderer2.push(`${$.escape(row.label)}`);
        if (row.context) {
          $$renderer2.push(`<!--[0--><span class="font-regular text-ink-muted">`);
          $.push_element($$renderer2, "span", 34, 93);
          $$renderer2.push(` \xB7 ${$.escape(row.context)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></p>`);
        $.pop_element();
        if (row.value) {
          $$renderer2.push(`<!--[0--><span class="text-body tabular-nums">`);
          $.push_element($$renderer2, "span", 34, 186);
          $$renderer2.push(`${$.escape(row.value)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` <div${$.attr_class($.clsx(styles.header()))}>`);
        $.push_element($$renderer2, "div", 35, 10);
        $$renderer2.push(`<p${$.attr_class($.clsx(styles.meta()))}>`);
        $.push_element($$renderer2, "p", 35, 39);
        $$renderer2.push(`${$.escape(row.summary ?? "")}</p>`);
        $.pop_element();
        if (row.detail) {
          $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.meta()))}>`);
          $.push_element($$renderer2, "p", 35, 103);
          $$renderer2.push(`${$.escape(row.detail)}</p>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` <div data-activity-track="" aria-hidden="true"${$.attr_class($.clsx(styles.track()))}${$.attr_style("", {
          height: `calc(var(--reddb-spatial-gap-md) * ${Math.max(1, ...row.events.map((event) => event.lane + 1))})`
        })}>`);
        $.push_element($$renderer2, "div", 36, 10);
        $$renderer2.push(`<!--[-->`);
        const each_array_1 = $.ensure_array_like(row.events);
        for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
          let event = each_array_1[$$index];
          $$renderer2.push(`<span${$.attr("data-activity-event", event.id)}${$.attr_class($.clsx(styles.event()))}${$.attr_style("", {
            left: `${event.left}%`,
            width: event.start === event.end ? "1px" : `${event.width}%`,
            top: `calc(var(--reddb-spatial-gap-md) * ${event.lane})`,
            height: "var(--reddb-spatial-gap-sm)",
            background: `var(--reddb-color-series-${event.series ?? 1})`
          })}>`);
          $.push_element($$renderer2, "span", 37, 50);
          $$renderer2.push(`</span>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` <ul class="sr-only">`);
        $.push_element($$renderer2, "ul", 39, 10);
        $$renderer2.push(`<!--[-->`);
        const each_array_2 = $.ensure_array_like(row.events);
        for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
          let event = each_array_2[$$index_1];
          $$renderer2.push(`<li>`);
          $.push_element($$renderer2, "li", 39, 68);
          $$renderer2.push(`${$.escape(event.label)}: ${$.escape(formatTime(event.start))} \u2013 ${$.escape(formatTime(event.end))}</li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></ul>`);
        $.pop_element();
        $$renderer2.push(`</li>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></ol>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` <div${$.attr_class($.clsx(styles.action()))}>`);
      $.push_element($$renderer2, "div", 44, 2);
      Button($$renderer2, {
        variant: "ghost",
        size: "sm",
        onclick: () => viewport?.scrollTo({ left: viewport.scrollWidth }),
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(endLabel)}`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(`</section>`);
      $.pop_element();
    },
    ActivityTimeline
  );
}
ActivityTimeline.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ActivityTimeline_default = ActivityTimeline;
export {
  ActivityTimeline_default as default
};
