import * as $ from "svelte/internal/server";
import { tick } from "svelte";
import {
  Button,
  Input,
  Textarea,
  EmptyState,
  StateIllustration,
  quietControl
} from "@reddb-io/design-system/base";
import { queueEmptyCompact, searchEmpty } from "@reddb-io/design-system/base/illustrations";
import Table from "./Table.svelte-component.js";
import {
  filterQueueMessages,
  queueSummary,
  queuePayload,
  displayQueueValue,
  queueEventTime,
  queueEmptyReason,
  queueEmptyCopy
} from "./queue-explorer.js";
import { explorerClasses as styles } from "./diff-explorer.variants.js";
function QueueExplorer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      messages,
      events,
      commands = [],
      context,
      error,
      onenqueue,
      class: className = ""
    } = $$props;
    let mode = "events";
    let filter = "";
    let selected = null;
    let composer = false;
    let payload = "";
    let busy = false;
    let failure = null;
    let inserted = 0;
    let input = void 0;
    let root;
    let controller;
    const filtered = $.derived(() => filterQueueMessages(messages, filter));
    const summary = $.derived(() => queueSummary(messages));
    const ids = $.derived(() => new Set(filtered().map((message) => message.id)));
    const visibleEvents = $.derived(() => events.filter((event) => ids().has(event.messageId)));
    const active = $.derived(() => filtered().find((message) => message.index === selected));
    const reason = $.derived(() => queueEmptyReason(messages.length, filtered().length, visibleEvents().length, mode));
    const rows = $.derived(() => visibleEvents().map((event, id) => ({ ...event, id })));
    const columns = [
      { key: "ts", header: "time", format: queueEventTime },
      { key: "collection", header: "source" },
      { key: "op", header: "op" },
      { key: "entityId", header: "entity" },
      { key: "lsn", header: "lsn", align: "end" },
      { key: "after", header: "after", format: displayQueueValue }
    ];
    function clear() {
      filter = "";
      selected = null;
      input?.focus();
    }
    async function choose(next) {
      mode = next;
      await tick();
      root.querySelector(`[data-queue-mode="${next}"]`)?.focus();
    }
    async function enqueue() {
      if (!onenqueue || !payload.trim() || busy) return;
      const task = new AbortController();
      controller = task;
      busy = true;
      failure = null;
      try {
        await onenqueue(queuePayload(payload), task.signal);
        if (task.signal.aborted) return;
        payload = "";
        inserted += 1;
      } catch (cause) {
        if (!task.signal.aborted) failure = cause instanceof Error ? cause.message : String(cause);
      } finally {
        if (controller === task && !task.signal.aborted) busy = false;
      }
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<section data-queue-explorer=""${$.attr("aria-label", label)}${$.attr_class(`@container ${styles.root} ${className}`)}>`);
      if (error) {
        $$renderer3.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(styles.detail))}>${$.escape(error)}</p>`);
      } else {
        $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
        const each_array = $.ensure_array_like(["events", "messages", "commands", "json"]);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let view = each_array[$$index];
          $$renderer3.push(`<button type="button"${$.attr("data-queue-mode", view)}${$.attr_class($.clsx(quietControl({
            selected: mode === view,
            class: "px-[var(--reddb-spatial-inset-sm)]"
          })))}${$.attr("aria-pressed", mode === view)}>${$.escape(view)}</button>`);
        }
        $$renderer3.push(`<!--]--> `);
        Button($$renderer3, {
          disabled: !onenqueue,
          "aria-pressed": composer,
          onclick: () => composer = !composer,
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->insert`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> <label>Filter queue messages `);
        Input($$renderer3, {
          "data-queue-filter": true,
          "aria-label": "Filter queue messages",
          get value() {
            return filter;
          },
          set value($$value) {
            filter = $$value;
            $$settled = false;
          },
          get ref() {
            return input;
          },
          set ref($$value) {
            input = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></label> `);
        if (filter) {
          $$renderer3.push("<!--[0-->");
          Button($$renderer3, {
            onclick: clear,
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->Clear queue filter`);
            },
            $$slots: { default: true }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <span>${$.escape(filtered().length)} messages \xB7 ${$.escape(visibleEvents().length)} events \xB7 ${$.escape(summary().activeConsumers)}
        active consumers${$.escape(context ? ` \xB7 ${context}` : "")}</span> `);
        if (summary().sources.length) {
          $$renderer3.push(`<!--[0--><span>from ${$.escape(summary().sources.join(", "))}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
        if (summary().dlcs.length) {
          $$renderer3.push(`<!--[0--><span>dlc ${$.escape(summary().dlcs.join(", "))}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div> `);
        if (composer) {
          $$renderer3.push(`<!--[0--><form${$.attr_class($.clsx(styles.toolbar))}><label>Message payload `);
          Textarea($$renderer3, {
            "aria-label": "Message payload",
            get value() {
              return payload;
            },
            set value($$value) {
              payload = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label>`);
          Button($$renderer3, {
            type: "submit",
            disabled: busy || !onenqueue || !payload.trim(),
            children: ($$renderer4) => {
              $$renderer4.push(`<!---->${$.escape(busy ? "Inserting\u2026" : "Insert message")}`);
            },
            $$slots: { default: true }
          });
          $$renderer3.push(`<!---->`);
          if (failure) {
            $$renderer3.push(`<!--[0--><p role="alert">${$.escape(failure)}</p>`);
          } else if (inserted) {
            $$renderer3.push(`<!--[1--><p role="status">${$.escape(inserted)} inserted. Refresh the collection to reload messages.</p>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></form>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (reason()) {
          $$renderer3.push(`<!--[0--><div data-renderer-empty="queue"${$.attr("data-empty-reason", reason())}${$.attr_class($.clsx(styles.detail))}>`);
          {
            let media = function($$renderer4) {
              StateIllustration($$renderer4, {
                art: reason() === "filtered" ? searchEmpty : queueEmptyCompact,
                size: "md"
              });
            }, actions = function($$renderer4) {
              if (reason() === "filtered") {
                $$renderer4.push("<!--[0-->");
                Button($$renderer4, {
                  onclick: clear,
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->Clear queue filter`);
                  },
                  $$slots: { default: true }
                });
              } else if (reason() === "unsupported") {
                $$renderer4.push("<!--[1-->");
                Button($$renderer4, {
                  onclick: () => choose("messages"),
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->View messages`);
                  },
                  $$slots: { default: true }
                });
              } else if (commands.length) {
                $$renderer4.push("<!--[2-->");
                Button($$renderer4, {
                  onclick: () => choose("commands"),
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->View queue commands`);
                  },
                  $$slots: { default: true }
                });
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]-->`);
            };
            EmptyState($$renderer3, {
              title: queueEmptyCopy[reason()].title,
              description: queueEmptyCopy[reason()].description,
              bordered: false,
              media,
              actions,
              $$slots: { media: true, actions: true }
            });
          }
          $$renderer3.push(`<!----></div>`);
        } else if (mode === "events") {
          $$renderer3.push("<!--[1-->");
          Table($$renderer3, {
            caption: context ? `${context} events` : "Queue events",
            captionHidden: true,
            columns,
            rows: rows(),
            rowKey: "id",
            pageSize: 80,
            columnVisibility: false
          });
        } else if (mode === "commands") {
          $$renderer3.push(`<!--[2--><div${$.attr_class($.clsx(styles.detail))}>`);
          const each_array_1 = $.ensure_array_like(commands);
          if (each_array_1.length !== 0) {
            $$renderer3.push("<!--[-->");
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let command = each_array_1[$$index_1];
              $$renderer3.push(`<div><p>${$.escape(command.label)} \xB7 ${$.escape(command.mutates ? "mutates" : "read-only")}</p> <pre${$.attr_class($.clsx(styles.value))}>${$.escape(command.query)}</pre> <p>${$.escape(command.note)}</p></div>`);
            }
          } else {
            $$renderer3.push(`<!--[!--><p>No queue commands provided.</p>`);
          }
          $$renderer3.push(`<!--]--></div>`);
        } else if (mode === "json") {
          $$renderer3.push(`<!--[3--><pre${$.attr_class($.clsx(styles.raw))}>${$.escape(JSON.stringify(filtered().map((message) => message.values), null, 2))}</pre>`);
        } else {
          $$renderer3.push(`<!--[-1--><div${$.attr_class($.clsx(styles.content))}><div${$.attr_class($.clsx(styles.list))} role="region" aria-label="Messages" tabindex="0"><!--[-->`);
          const each_array_2 = $.ensure_array_like(filtered());
          for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
            let message = each_array_2[$$index_2];
            $$renderer3.push(`<button type="button"${$.attr_class($.clsx(quietControl({
              selected: active()?.index === message.index,
              focus: "inset",
              class: styles.row
            })))}${$.attr("aria-pressed", active()?.index === message.index)}><span>${$.escape(message.id)}</span><span>${$.escape(message.state)}</span><span>${$.escape(message.consumer ?? "")}</span><span class="min-w-0 truncate">${$.escape(displayQueueValue(message.message))}</span></button>`);
          }
          $$renderer3.push(`<!--]--></div> <div${$.attr_class($.clsx(styles.detail))} role="region" aria-label="Message details" tabindex="0">`);
          if (active()) {
            $$renderer3.push(`<!--[0--><p>${$.escape(active().id)} \xB7 ${$.escape(active().state)}</p> <p>consumer ${$.escape(active().consumer ?? "none")} \xB7 dlc ${$.escape(active().dlc ?? "none")}</p> <pre${$.attr_class($.clsx(styles.value))}>${$.escape(displayQueueValue(active().message))}</pre>`);
          } else {
            $$renderer3.push(`<!--[-1--><p>Select a message to inspect payload, delivery state, consumer, and
              DLC link.</p>`);
          }
          $$renderer3.push(`<!--]--></div></div>`);
        }
        $$renderer3.push(`<!--]--> <div${$.attr_class($.clsx(styles.toolbar))}><!--[-->`);
        const each_array_3 = $.ensure_array_like([...summary().states, ...summary().operations]);
        for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
          let [state, count] = each_array_3[$$index_3];
          $$renderer3.push(`<span>${$.escape(state)} ${$.escape(count)}</span>`);
        }
        $$renderer3.push(`<!--]--></div>`);
      }
      $$renderer3.push(`<!--]--></section>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  QueueExplorer as default
};
