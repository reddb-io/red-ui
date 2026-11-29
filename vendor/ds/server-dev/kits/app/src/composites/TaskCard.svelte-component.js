TaskCard[$.FILENAME] = "kits/app/src/composites/TaskCard.svelte";
import * as $ from "svelte/internal/server";
import {
  Link,
  Progress,
  StatusIndicator,
  formatPercent,
  normalizeRange
} from "@reddb-io/design-system/base";
import { TASK_STATE_LABELS, TASK_STATE_TONES, validateTasks } from "./task-list.behavior.js";
import { taskList } from "./task-list.variants.js";
import { operational } from "../operational.variants.js";
function TaskCard($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { item, surface = true, actions, class: className } = $$props;
      const task = $.derived(() => validateTasks([item])[0]);
      const slots = taskList();
      const frame = operational();
      $$renderer2.push(`<div data-task-card=""${$.attr("data-state", task().state)}${$.attr_class($.clsx([surface ? frame.root() : "", frame.body(), className].filter(Boolean).join(" ")))}>`);
      $.push_element($$renderer2, "div", 31, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(slots.header()))}>`);
      $.push_element($$renderer2, "div", 38, 2);
      $$renderer2.push(`<p${$.attr_class($.clsx(slots.title()))}>`);
      $.push_element($$renderer2, "p", 39, 4);
      if (task().href) {
        $$renderer2.push("<!--[0-->");
        Link($$renderer2, {
          href: task().href,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(task().title)}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push(`<!--[-1-->${$.escape(task().title)}`);
      }
      $$renderer2.push(`<!--]--></p>`);
      $.pop_element();
      $$renderer2.push(` `);
      StatusIndicator($$renderer2, {
        label: task().stateLabel ?? TASK_STATE_LABELS[task().state],
        tone: task().tone ?? TASK_STATE_TONES[task().state]
      });
      $$renderer2.push(`<!----></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (task().description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots.description()))}>`);
        $.push_element($$renderer2, "p", 48, 24);
        $$renderer2.push(`${$.escape(task().description)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (task().progress !== void 0) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots.progress()))}>`);
        $.push_element($$renderer2, "div", 51, 35);
        Progress($$renderer2, {
          label: `${task().title} progress`,
          value: task().progress,
          formatValue: task().progressLabel ? () => task().progressLabel : void 0,
          class: "min-w-0 flex-1"
        });
        $$renderer2.push(`<!---->`);
        if (task().progress !== null) {
          $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(slots.reading()))}>`);
          $.push_element($$renderer2, "span", 57, 36);
          $$renderer2.push(`${$.escape(task().progressLabel ?? formatPercent(normalizeRange(task().progress, 0, 100)))}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (task().worker || task().estimate) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots.context()))}>`);
        $.push_element($$renderer2, "div", 64, 36);
        if (task().worker) {
          $$renderer2.push(`<!--[0--><span>`);
          $.push_element($$renderer2, "span", 65, 23);
          $$renderer2.push(`${$.escape(task().worker)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
        if (task().estimate) {
          $$renderer2.push(`<!--[0--><span>`);
          $.push_element($$renderer2, "span", 65, 73);
          $$renderer2.push(`${$.escape(task().estimate)}</span>`);
          $.pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (task().reason) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots.reason()))}>`);
        $.push_element($$renderer2, "p", 69, 19);
        $$renderer2.push(`${$.escape(task().reason)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots.actions()))}>`);
        $.push_element($$renderer2, "div", 70, 15);
        actions($$renderer2, task());
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    TaskCard
  );
}
TaskCard.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TaskCard_default = TaskCard;
export {
  TaskCard_default as default
};
