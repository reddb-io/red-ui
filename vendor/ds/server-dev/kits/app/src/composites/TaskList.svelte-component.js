TaskList[$.FILENAME] = "kits/app/src/composites/TaskList.svelte";
import * as $ from "svelte/internal/server";
import TaskCard from "./TaskCard.svelte-component.js";
import { EmptyState } from "@reddb-io/design-system/base";
import { validateTasks } from "./task-list.behavior.js";
import { taskList } from "./task-list.variants.js";
function TaskList($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        items,
        actions,
        empty,
        emptyLabel = "No tasks",
        emptyDescription,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const tasks = $.derived(() => validateTasks(items));
      const slots = taskList();
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-task-list": true,
        class: $.clsx(slots.root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "div", 38, 0);
      if (tasks().length) {
        $$renderer2.push(`<!--[0--><ul${$.attr("aria-label", label)}${$.attr_class($.clsx(slots.list()))}>`);
        $.push_element($$renderer2, "ul", 40, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = $.ensure_array_like(tasks());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let item = each_array[$$index];
          $$renderer2.push(`<li${$.attr("data-task-id", item.id)}${$.attr("data-state", item.state)}${$.attr_class($.clsx(slots.item()))}>`);
          $.push_element($$renderer2, "li", 42, 8);
          TaskCard($$renderer2, { item, surface: false, actions });
          $$renderer2.push(`<!----></li>`);
          $.pop_element();
        }
        $$renderer2.push(`<!--]--></ul>`);
        $.pop_element();
      } else if (empty) {
        $$renderer2.push("<!--[1-->");
        empty($$renderer2);
        $$renderer2.push(`<!---->`);
      } else {
        $$renderer2.push("<!--[-1-->");
        EmptyState($$renderer2, { title: emptyLabel, description: emptyDescription, size: "sm" });
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    TaskList
  );
}
TaskList.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TaskList_default = TaskList;
export {
  TaskList_default as default
};
