EventSeriesExplorer[$.FILENAME] = "kits/data/src/EventSeriesExplorer.svelte";
import * as $ from "svelte/internal/server";
import { Button, quietControl } from "@reddb-io/design-system/base";
import TimeSeries from "./TimeSeries.svelte-component.js";
import Table from "./Table.svelte-component.js";
import {
  normalizeEventPoints,
  bucketOptions,
  bucketLabel,
  effectiveBucketMs,
  seriesBuckets,
  formatEventTime,
  eventPayload
} from "./event-series-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
function EventSeriesExplorer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        series,
        context,
        emptyLabel = "No time series to inspect.",
        class: className = ""
      } = $$props;
      let metric = "";
      let mode = "rate";
      let requested = 6e4;
      let selected = null;
      const current = $.derived(() => series.find((item) => item.id === metric) ?? series[0]);
      const points = $.derived(() => normalizeEventPoints(current()?.points ?? []));
      const interval = $.derived(() => effectiveBucketMs(points(), requested));
      const buckets = $.derived(() => seriesBuckets(points(), interval()));
      const selection = $.derived(() => buckets().some((bucket) => bucket.t === selected) ? selected : null);
      const visible = $.derived(() => points().filter((point) => selection() === null || point.t >= selection() && point.t < selection() + interval()));
      const plot = $.derived(() => mode === "rate" ? buckets().map((bucket) => ({ x: new Date(bucket.t), y: bucket.count })) : points().map((point) => ({ x: new Date(point.t), y: point.v })));
      const rows = $.derived(() => visible().map((point, id) => ({
        id,
        time: formatEventTime(point.t),
        value: point.v,
        log: eventPayload(point.raw)
      })));
      const columns = [
        { key: "time", header: "time" },
        { key: "value", header: "value", align: "end" },
        { key: "log", header: "log" }
      ];
      const selectClass = styles.select;
      $$renderer2.push(`<section data-event-series-explorer=""${$.attr("aria-label", label)}${$.attr_class(`${styles.root} ${className}`)}>`);
      $.push_element($$renderer2, "section", 69, 0);
      if (!current()) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles.detail))}>`);
        $.push_element($$renderer2, "p", 74, 16);
        $$renderer2.push(`${$.escape(emptyLabel)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><div${$.attr_class($.clsx(styles.toolbar))}>`);
        $.push_element($$renderer2, "div", 75, 4);
        $$renderer2.push(`<button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === "rate",
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === "rate")}>`);
        $.push_element($$renderer2, "button", 76, 6);
        $$renderer2.push(`Writes/${$.escape(bucketLabel(interval()))}</button>`);
        $.pop_element();
        $$renderer2.push(` <button type="button"${$.attr_class($.clsx(quietControl({
          selected: mode === "line",
          class: "px-[var(--reddb-spatial-inset-sm)]"
        })))}${$.attr("aria-pressed", mode === "line")}>`);
        $.push_element($$renderer2, "button", 85, 6);
        $$renderer2.push(`Value</button>`);
        $.pop_element();
        $$renderer2.push(` <label class="flex min-w-0 max-w-full flex-col">`);
        $.push_element($$renderer2, "label", 94, 6);
        $$renderer2.push(`Metric `);
        $$renderer2.select(
          {
            class: selectClass,
            value: current().id,
            onchange: (event) => {
              metric = event.currentTarget.value;
              selected = null;
            }
          },
          ($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            const each_array = $.ensure_array_like(series);
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let item = each_array[$$index];
              $$renderer3.option({ value: item.id }, ($$renderer4) => {
                $.push_element($$renderer4, "option", 102, 43);
                $$renderer4.push(`${$.escape(item.label)}`);
                $.pop_element();
              });
            }
            $$renderer3.push(`<!--]-->`);
          }
        );
        $$renderer2.push(`</label>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (mode === "rate") {
          $$renderer2.push(`<!--[0--><label class="flex min-w-0 max-w-full flex-col">`);
          $.push_element($$renderer2, "label", 107, 27);
          $$renderer2.push(`Bucket `);
          $$renderer2.select(
            {
              class: selectClass,
              value: requested,
              onchange: (event) => {
                requested = Number(event.currentTarget.value);
                selected = null;
              }
            },
            ($$renderer3) => {
              $$renderer3.push(`<!--[-->`);
              const each_array_1 = $.ensure_array_like(bucketOptions);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let ms = each_array_1[$$index_1];
                $$renderer3.option({ value: ms }, ($$renderer4) => {
                  $.push_element($$renderer4, "option", 115, 40);
                  $$renderer4.push(`${$.escape(bucketLabel(ms))}`);
                  $.pop_element();
                });
              }
              $$renderer3.push(`<!--]-->`);
            }
          );
          $$renderer2.push(`</label>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <label class="flex min-w-0 max-w-full flex-col">`);
        $.push_element($$renderer2, "label", 120, 6);
        $$renderer2.push(`Inspect bucket `);
        $$renderer2.select(
          {
            class: selectClass,
            value: selection() === null ? "" : String(selection()),
            onchange: (event) => selected = event.currentTarget.value === "" ? null : Number(event.currentTarget.value)
          },
          ($$renderer3) => {
            $$renderer3.option({ value: "" }, ($$renderer4) => {
              $.push_element($$renderer4, "option", 129, 11);
              $$renderer4.push(`All events`);
              $.pop_element();
            });
            $$renderer3.push(`<!--[-->`);
            const each_array_2 = $.ensure_array_like(buckets());
            for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
              let bucket = each_array_2[$$index_2];
              $$renderer3.option({ value: String(bucket.t) }, ($$renderer4) => {
                $.push_element($$renderer4, "option", 130, 47);
                $$renderer4.push(`${$.escape(formatEventTime(bucket.t))} \xB7 ${$.escape(bucket.count)} writes \xB7 sum ${$.escape(bucket.sum)}`);
                $.pop_element();
              });
            }
            $$renderer3.push(`<!--]-->`);
          }
        );
        $$renderer2.push(`</label>`);
        $.pop_element();
        $$renderer2.push(` `);
        if (selection() !== null) {
          $$renderer2.push("<!--[0-->");
          Button($$renderer2, {
            onclick: () => selected = null,
            children: $.prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->Clear bucket`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
        $$renderer2.push(` `);
        TimeSeries($$renderer2, {
          label: `${label}: ${mode === "rate" ? "writes per bucket" : current().label}`,
          data: plot(),
          variant: mode === "rate" ? "bar" : "line",
          curve: "linear",
          size: "md",
          onselect: mode === "rate" ? (value) => selected = value : void 0,
          interactive: true
        });
        $$renderer2.push(`<!----> `);
        Table($$renderer2, {
          caption: `${label} events`,
          captionHidden: true,
          columns,
          rows: rows(),
          rowKey: "id",
          pageSize: 80,
          columnVisibility: false
        });
        $$renderer2.push(`<!----> <p${$.attr_class($.clsx(styles.detail))}>`);
        $.push_element($$renderer2, "p", 157, 4);
        $$renderer2.push(`${$.escape(visible().length)} inserts${$.escape(context ? ` \xB7 ${context}` : "")}${$.escape(selection() !== null ? ` \xB7 bucket ${formatEventTime(selection())}` : "")}</p>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    EventSeriesExplorer
  );
}
EventSeriesExplorer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var EventSeriesExplorer_default = EventSeriesExplorer;
export {
  EventSeriesExplorer_default as default
};
