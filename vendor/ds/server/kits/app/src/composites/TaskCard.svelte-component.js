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
  $$renderer.component(($$renderer2) => {
    let { item, surface = true, actions, class: className } = $$props;
    const task = $.derived(() => validateTasks([item])[0]);
    const slots = taskList();
    const frame = operational();
    $$renderer2.push(`<div data-task-card=""${$.attr("data-state", task().state)}${$.attr_class($.clsx([surface ? frame.root() : "", frame.body(), className].filter(Boolean).join(" ")))}><div${$.attr_class($.clsx(slots.header()))}><p${$.attr_class($.clsx(slots.title()))}>`);
    if (task().href) {
      $$renderer2.push("<!--[0-->");
      Link($$renderer2, {
        href: task().href,
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(task().title)}`);
        },
        $$slots: { default: true }
      });
    } else {
      $$renderer2.push(`<!--[-1-->${$.escape(task().title)}`);
    }
    $$renderer2.push(`<!--]--></p> `);
    StatusIndicator($$renderer2, {
      label: task().stateLabel ?? TASK_STATE_LABELS[task().state],
      tone: task().tone ?? TASK_STATE_TONES[task().state]
    });
    $$renderer2.push(`<!----></div> `);
    if (task().description) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots.description()))}>${$.escape(task().description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (task().progress !== void 0) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots.progress()))}>`);
      Progress($$renderer2, {
        label: `${task().title} progress`,
        value: task().progress,
        formatValue: task().progressLabel ? () => task().progressLabel : void 0,
        class: "min-w-0 flex-1"
      });
      $$renderer2.push(`<!---->`);
      if (task().progress !== null) {
        $$renderer2.push(`<!--[0--><span aria-hidden="true"${$.attr_class($.clsx(slots.reading()))}>${$.escape(task().progressLabel ?? formatPercent(normalizeRange(task().progress, 0, 100)))}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (task().worker || task().estimate) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots.context()))}>`);
      if (task().worker) {
        $$renderer2.push(`<!--[0--><span>${$.escape(task().worker)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
      if (task().estimate) {
        $$renderer2.push(`<!--[0--><span>${$.escape(task().estimate)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (task().reason) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(slots.reason()))}>${$.escape(task().reason)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (actions) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(slots.actions()))}>`);
      actions($$renderer2, task());
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  TaskCard as default
};
