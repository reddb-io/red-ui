import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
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
var root_1 = $.from_html(`<p role="alert"> </p>`);
var root_2 = $.from_html(`<button type="button"> </button>`);
var root_3 = $.from_html(`<span> </span>`);
var root_4 = $.from_html(`<p role="status"> </p>`);
var root_5 = $.from_html(`<form><label>Message payload <!></label><!><!></form>`);
var root_6 = $.from_html(`<div data-renderer-empty="queue"><!></div>`);
var root_7 = $.from_html(`<div><p> </p> <pre> </pre> <p> </p></div>`);
var root_8 = $.from_html(`<p>No queue commands provided.</p>`);
var root_9 = $.from_html(`<div></div>`);
var root_10 = $.from_html(`<pre> </pre>`);
var root_11 = $.from_html(`<button type="button"><span> </span><span> </span><span> </span><span class="min-w-0 truncate"> </span></button>`);
var root_12 = $.from_html(`<p> </p> <p> </p> <pre> </pre>`, 1);
var root_13 = $.from_html(`<p>Select a message to inspect payload, delivery state, consumer, and
              DLC link.</p>`);
var root_14 = $.from_html(`<div><div role="region" aria-label="Messages" tabindex="0"></div> <div role="region" aria-label="Message details" tabindex="0"><!></div></div>`);
var root_15 = $.from_html(`<div><!> <!> <label>Filter queue messages <!></label> <!> <span> </span> <!><!></div> <!> <!> <div></div>`, 1);
var root_16 = $.from_html(`<section data-queue-explorer=""><!></section>`);
function QueueExplorer($$anchor, $$props) {
  $.push($$props, true);
  let commands = $.prop($$props, "commands", 19, () => []), className = $.prop($$props, "class", 3, "");
  let mode = $.state("events");
  let filter = $.state("");
  let selected = $.state(null);
  let composer = $.state(false);
  let payload = $.state("");
  let busy = $.state(false);
  let failure = $.state(null);
  let inserted = $.state(0);
  let input = $.state(void 0);
  let root;
  let controller;
  $.user_effect(() => {
    void $$props.context;
    controller?.abort();
    $.set(payload, "");
    $.set(failure, null);
    $.set(busy, false);
    $.set(inserted, 0);
    $.set(selected, null);
    return () => controller?.abort();
  });
  const filtered = $.derived(() => filterQueueMessages($$props.messages, $.get(filter)));
  const summary = $.derived(() => queueSummary($$props.messages));
  const ids = $.derived(() => new Set($.get(filtered).map((message) => message.id)));
  const visibleEvents = $.derived(() => $$props.events.filter((event) => $.get(ids).has(event.messageId)));
  const active = $.derived(() => $.get(filtered).find((message) => message.index === $.get(selected)));
  const reason = $.derived(() => queueEmptyReason($$props.messages.length, $.get(filtered).length, $.get(visibleEvents).length, $.get(mode)));
  const rows = $.derived(() => $.get(visibleEvents).map((event, id) => ({ ...event, id })));
  const columns = [
    { key: "ts", header: "time", format: queueEventTime },
    { key: "collection", header: "source" },
    { key: "op", header: "op" },
    { key: "entityId", header: "entity" },
    { key: "lsn", header: "lsn", align: "end" },
    { key: "after", header: "after", format: displayQueueValue }
  ];
  function clear() {
    $.set(filter, "");
    $.set(selected, null);
    $.get(input)?.focus();
  }
  async function choose(next) {
    $.set(mode, next, true);
    await tick();
    root.querySelector(`[data-queue-mode="${next}"]`)?.focus();
  }
  async function enqueue() {
    if (!$$props.onenqueue || !$.get(payload).trim() || $.get(busy)) return;
    const task = new AbortController();
    controller = task;
    $.set(busy, true);
    $.set(failure, null);
    try {
      await $$props.onenqueue(queuePayload($.get(payload)), task.signal);
      if (task.signal.aborted) return;
      $.set(payload, "");
      $.set(inserted, $.get(inserted) + 1);
    } catch (cause) {
      if (!task.signal.aborted) $.set(failure, cause instanceof Error ? cause.message : String(cause), true);
    } finally {
      if (controller === task && !task.signal.aborted) $.set(busy, false);
    }
  }
  var section = root_16();
  var node = $.child(section);
  {
    var consequent = ($$anchor2) => {
      var p = root_1();
      var text = $.only_child(p, true);
      $.template_effect(() => {
        $.set_class(p, 1, $.clsx(styles.detail));
        $.set_text(text, $$props.error);
      });
      $.append($$anchor2, p);
    };
    var alternate_2 = ($$anchor2) => {
      var fragment = root_15();
      var div = $.first_child(fragment);
      var node_1 = $.child(div);
      $.each(node_1, 16, () => ["events", "messages", "commands", "json"], $.index, ($$anchor3, view) => {
        var button = root_2();
        var text_1 = $.only_child(button, true);
        $.template_effect(
          ($0) => {
            $.set_attribute(button, "data-queue-mode", view);
            $.set_class(button, 1, $0);
            $.set_attribute(button, "aria-pressed", $.get(mode) === view);
            $.set_text(text_1, view);
          },
          [
            () => $.clsx(quietControl({
              selected: $.get(mode) === view,
              class: "px-[var(--reddb-spatial-inset-sm)]"
            }))
          ]
        );
        $.delegated("click", button, () => $.set(mode, view, true));
        $.append($$anchor3, button);
      });
      var node_2 = $.sibling(node_1, 2);
      {
        let $0 = $.derived(() => !$$props.onenqueue);
        Button(node_2, {
          get disabled() {
            return $.get($0);
          },
          get "aria-pressed"() {
            return $.get(composer);
          },
          onclick: () => $.set(composer, !$.get(composer)),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_2 = $.text("insert");
            $.append($$anchor3, text_2);
          },
          $$slots: { default: true }
        });
      }
      var label_1 = $.sibling(node_2, 2);
      var node_3 = $.sibling($.child(label_1));
      Input(node_3, {
        "data-queue-filter": true,
        "aria-label": "Filter queue messages",
        get value() {
          return $.get(filter);
        },
        set value($$value) {
          $.set(filter, $$value, true);
        },
        get ref() {
          return $.get(input);
        },
        set ref($$value) {
          $.set(input, $$value, true);
        }
      });
      $.reset(label_1);
      var node_4 = $.sibling(label_1, 2);
      {
        var consequent_1 = ($$anchor3) => {
          Button($$anchor3, {
            onclick: clear,
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_3 = $.text("Clear queue filter");
              $.append($$anchor4, text_3);
            },
            $$slots: { default: true }
          });
        };
        $.if(node_4, ($$render) => {
          if ($.get(filter)) $$render(consequent_1);
        });
      }
      var span = $.sibling(node_4, 2);
      var text_4 = $.only_child(span);
      var node_5 = $.sibling(span, 2);
      {
        var consequent_2 = ($$anchor3) => {
          var span_1 = root_3();
          var text_5 = $.only_child(span_1);
          $.template_effect(($0) => $.set_text(text_5, `from ${$0 ?? ""}`), [() => $.get(summary).sources.join(", ")]);
          $.append($$anchor3, span_1);
        };
        $.if(node_5, ($$render) => {
          if ($.get(summary).sources.length) $$render(consequent_2);
        });
      }
      var node_6 = $.sibling(node_5);
      {
        var consequent_3 = ($$anchor3) => {
          var span_2 = root_3();
          var text_6 = $.only_child(span_2);
          $.template_effect(($0) => $.set_text(text_6, `dlc ${$0 ?? ""}`), [() => $.get(summary).dlcs.join(", ")]);
          $.append($$anchor3, span_2);
        };
        $.if(node_6, ($$render) => {
          if ($.get(summary).dlcs.length) $$render(consequent_3);
        });
      }
      $.reset(div);
      var node_7 = $.sibling(div, 2);
      {
        var consequent_6 = ($$anchor3) => {
          var form = root_5();
          var label_2 = $.child(form);
          var node_8 = $.sibling($.child(label_2));
          Textarea(node_8, {
            "aria-label": "Message payload",
            get value() {
              return $.get(payload);
            },
            set value($$value) {
              $.set(payload, $$value, true);
            }
          });
          $.reset(label_2);
          var node_9 = $.sibling(label_2);
          {
            let $0 = $.derived(() => $.get(busy) || !$$props.onenqueue || !$.get(payload).trim());
            Button(node_9, {
              type: "submit",
              get disabled() {
                return $.get($0);
              },
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_7 = $.text();
                $.template_effect(() => $.set_text(text_7, $.get(busy) ? "Inserting\u2026" : "Insert message"));
                $.append($$anchor4, text_7);
              },
              $$slots: { default: true }
            });
          }
          var node_10 = $.sibling(node_9);
          {
            var consequent_4 = ($$anchor4) => {
              var p_1 = root_1();
              var text_8 = $.only_child(p_1, true);
              $.template_effect(() => $.set_text(text_8, $.get(failure)));
              $.append($$anchor4, p_1);
            };
            var consequent_5 = ($$anchor4) => {
              var p_2 = root_4();
              var text_9 = $.only_child(p_2);
              $.template_effect(() => $.set_text(text_9, `${$.get(inserted) ?? ""} inserted. Refresh the collection to reload messages.`));
              $.append($$anchor4, p_2);
            };
            $.if(node_10, ($$render) => {
              if ($.get(failure)) $$render(consequent_4);
              else if ($.get(inserted)) $$render(consequent_5, 1);
            });
          }
          $.reset(form);
          $.template_effect(() => $.set_class(form, 1, $.clsx(styles.toolbar)));
          $.event("submit", form, (event) => {
            event.preventDefault();
            void enqueue();
          });
          $.append($$anchor3, form);
        };
        $.if(node_7, ($$render) => {
          if ($.get(composer)) $$render(consequent_6);
        });
      }
      var node_11 = $.sibling(node_7, 2);
      {
        var consequent_10 = ($$anchor3) => {
          var div_1 = root_6();
          var node_12 = $.child(div_1);
          {
            const media = ($$anchor4) => {
              {
                let $0 = $.derived(() => $.get(reason) === "filtered" ? searchEmpty : queueEmptyCompact);
                StateIllustration($$anchor4, {
                  get art() {
                    return $.get($0);
                  },
                  size: "md"
                });
              }
            };
            const actions = ($$anchor4) => {
              var fragment_4 = $.comment();
              var node_13 = $.first_child(fragment_4);
              {
                var consequent_7 = ($$anchor5) => {
                  Button($$anchor5, {
                    onclick: clear,
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_10 = $.text("Clear queue filter");
                      $.append($$anchor6, text_10);
                    },
                    $$slots: { default: true }
                  });
                };
                var consequent_8 = ($$anchor5) => {
                  Button($$anchor5, {
                    onclick: () => choose("messages"),
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_11 = $.text("View messages");
                      $.append($$anchor6, text_11);
                    },
                    $$slots: { default: true }
                  });
                };
                var consequent_9 = ($$anchor5) => {
                  Button($$anchor5, {
                    onclick: () => choose("commands"),
                    children: ($$anchor6, $$slotProps) => {
                      $.next();
                      var text_12 = $.text("View queue commands");
                      $.append($$anchor6, text_12);
                    },
                    $$slots: { default: true }
                  });
                };
                $.if(node_13, ($$render) => {
                  if ($.get(reason) === "filtered") $$render(consequent_7);
                  else if ($.get(reason) === "unsupported") $$render(consequent_8, 1);
                  else if (commands().length) $$render(consequent_9, 2);
                });
              }
              $.append($$anchor4, fragment_4);
            };
            EmptyState(node_12, {
              get title() {
                return queueEmptyCopy[$.get(reason)].title;
              },
              get description() {
                return queueEmptyCopy[$.get(reason)].description;
              },
              bordered: false,
              media,
              actions,
              $$slots: { media: true, actions: true }
            });
          }
          $.reset(div_1);
          $.template_effect(() => {
            $.set_attribute(div_1, "data-empty-reason", $.get(reason));
            $.set_class(div_1, 1, $.clsx(styles.detail));
          });
          $.append($$anchor3, div_1);
        };
        var consequent_11 = ($$anchor3) => {
          {
            let $0 = $.derived(() => $$props.context ? `${$$props.context} events` : "Queue events");
            Table($$anchor3, {
              get caption() {
                return $.get($0);
              },
              captionHidden: true,
              get columns() {
                return columns;
              },
              get rows() {
                return $.get(rows);
              },
              rowKey: "id",
              pageSize: 80,
              columnVisibility: false
            });
          }
        };
        var consequent_12 = ($$anchor3) => {
          var div_2 = root_9();
          $.each(
            div_2,
            21,
            commands,
            (command) => command.query,
            ($$anchor4, command) => {
              var div_3 = root_7();
              var p_3 = $.child(div_3);
              var text_13 = $.only_child(p_3);
              var pre = $.sibling(p_3, 2);
              var text_14 = $.only_child(pre, true);
              var p_4 = $.sibling(pre, 2);
              var text_15 = $.only_child(p_4, true);
              $.reset(div_3);
              $.template_effect(() => {
                $.set_text(text_13, `${$.get(command).label ?? ""} \xB7 ${$.get(command).mutates ? "mutates" : "read-only"}`);
                $.set_class(pre, 1, $.clsx(styles.value));
                $.set_text(text_14, $.get(command).query);
                $.set_text(text_15, $.get(command).note);
              });
              $.append($$anchor4, div_3);
            },
            ($$anchor4) => {
              var p_5 = root_8();
              $.append($$anchor4, p_5);
            }
          );
          $.reset(div_2);
          $.template_effect(() => $.set_class(div_2, 1, $.clsx(styles.detail)));
          $.append($$anchor3, div_2);
        };
        var consequent_13 = ($$anchor3) => {
          var pre_1 = root_10();
          var text_16 = $.only_child(pre_1, true);
          $.template_effect(
            ($0) => {
              $.set_class(pre_1, 1, $.clsx(styles.raw));
              $.set_text(text_16, $0);
            },
            [
              () => JSON.stringify($.get(filtered).map((message) => message.values), null, 2)
            ]
          );
          $.append($$anchor3, pre_1);
        };
        var alternate_1 = ($$anchor3) => {
          var div_4 = root_14();
          var div_5 = $.child(div_4);
          $.each(div_5, 21, () => $.get(filtered), (message) => message.index, ($$anchor4, message) => {
            var button_1 = root_11();
            var span_3 = $.child(button_1);
            var text_17 = $.only_child(span_3, true);
            var span_4 = $.sibling(span_3);
            var text_18 = $.only_child(span_4, true);
            var span_5 = $.sibling(span_4);
            var text_19 = $.only_child(span_5, true);
            var span_6 = $.sibling(span_5);
            var text_20 = $.only_child(span_6, true);
            $.reset(button_1);
            $.template_effect(
              ($0, $1) => {
                $.set_class(button_1, 1, $0);
                $.set_attribute(button_1, "aria-pressed", $.get(active)?.index === $.get(message).index);
                $.set_text(text_17, $.get(message).id);
                $.set_text(text_18, $.get(message).state);
                $.set_text(text_19, $.get(message).consumer ?? "");
                $.set_text(text_20, $1);
              },
              [
                () => $.clsx(quietControl({
                  selected: $.get(active)?.index === $.get(message).index,
                  focus: "inset",
                  class: styles.row
                })),
                () => displayQueueValue($.get(message).message)
              ]
            );
            $.delegated("click", button_1, () => $.set(selected, $.get(message).index, true));
            $.append($$anchor4, button_1);
          });
          $.reset(div_5);
          var div_6 = $.sibling(div_5, 2);
          var node_14 = $.child(div_6);
          {
            var consequent_14 = ($$anchor4) => {
              var fragment_9 = root_12();
              var p_6 = $.first_child(fragment_9);
              var text_21 = $.only_child(p_6);
              var p_7 = $.sibling(p_6, 2);
              var text_22 = $.only_child(p_7);
              var pre_2 = $.sibling(p_7, 2);
              var text_23 = $.only_child(pre_2, true);
              $.template_effect(
                ($0) => {
                  $.set_text(text_21, `${$.get(active).id ?? ""} \xB7 ${$.get(active).state ?? ""}`);
                  $.set_text(text_22, `consumer ${$.get(active).consumer ?? "none" ?? ""} \xB7 dlc ${$.get(active).dlc ?? "none" ?? ""}`);
                  $.set_class(pre_2, 1, $.clsx(styles.value));
                  $.set_text(text_23, $0);
                },
                [() => displayQueueValue($.get(active).message)]
              );
              $.append($$anchor4, fragment_9);
            };
            var alternate = ($$anchor4) => {
              var p_8 = root_13();
              $.append($$anchor4, p_8);
            };
            $.if(node_14, ($$render) => {
              if ($.get(active)) $$render(consequent_14);
              else $$render(alternate, -1);
            });
          }
          $.reset(div_6);
          $.reset(div_4);
          $.template_effect(() => {
            $.set_class(div_4, 1, $.clsx(styles.content));
            $.set_class(div_5, 1, $.clsx(styles.list));
            $.set_class(div_6, 1, $.clsx(styles.detail));
          });
          $.append($$anchor3, div_4);
        };
        $.if(node_11, ($$render) => {
          if ($.get(reason)) $$render(consequent_10);
          else if ($.get(mode) === "events") $$render(consequent_11, 1);
          else if ($.get(mode) === "commands") $$render(consequent_12, 2);
          else if ($.get(mode) === "json") $$render(consequent_13, 3);
          else $$render(alternate_1, -1);
        });
      }
      var div_7 = $.sibling(node_11, 2);
      $.each(div_7, 21, () => [...$.get(summary).states, ...$.get(summary).operations], $.index, ($$anchor3, $$item) => {
        var $$array = $.derived(() => $.to_array($.get($$item), 2));
        let state = () => $.get($$array)[0];
        let count = () => $.get($$array)[1];
        var span_7 = root_3();
        var text_24 = $.only_child(span_7);
        $.template_effect(() => $.set_text(text_24, `${state() ?? ""} ${count() ?? ""}`));
        $.append($$anchor3, span_7);
      });
      $.reset(div_7);
      $.template_effect(() => {
        $.set_class(div, 1, $.clsx(styles.toolbar));
        $.set_text(text_4, `${$.get(filtered).length ?? ""} messages \xB7 ${$.get(visibleEvents).length ?? ""} events \xB7 ${$.get(summary).activeConsumers ?? ""}
        active consumers${$$props.context ? ` \xB7 ${$$props.context}` : ""}`);
        $.set_class(div_7, 1, $.clsx(styles.toolbar));
      });
      $.append($$anchor2, fragment);
    };
    $.if(node, ($$render) => {
      if ($$props.error) $$render(consequent);
      else $$render(alternate_2, -1);
    });
  }
  $.reset(section);
  $.bind_this(section, ($$value) => root = $$value, () => root);
  $.template_effect(() => {
    $.set_attribute(section, "aria-label", $$props.label);
    $.set_class(section, 1, `@container ${styles.root} ${className()}`);
  });
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  QueueExplorer as default
};
