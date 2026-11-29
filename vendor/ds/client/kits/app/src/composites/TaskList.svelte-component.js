import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import TaskCard from "./TaskCard.svelte-component.js";
import { EmptyState } from "@reddb-io/design-system/base";
import { validateTasks } from "./task-list.behavior.js";
import { taskList } from "./task-list.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "items",
  "actions",
  "empty",
  "emptyLabel",
  "emptyDescription",
  "class"
]);
var root = $.from_html(`<li><!></li>`);
var root_1 = $.from_html(`<ul></ul>`);
var root_2 = $.from_html(`<div><!></div>`);
function TaskList($$anchor, $$props) {
  $.push($$props, true);
  let emptyLabel = $.prop($$props, "emptyLabel", 3, "No tasks"), rest = $.rest_props($$props, rest_excludes);
  const tasks = $.derived(() => validateTasks($$props.items));
  const slots = taskList();
  var div = root_2();
  $.attribute_effect(div, ($0) => ({ ...rest, "data-task-list": true, class: $0 }), [() => slots.root({ class: $$props.class })]);
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var ul = root_1();
      $.each(ul, 21, () => $.get(tasks), (item) => item.id, ($$anchor3, item) => {
        var li = root();
        var node_1 = $.child(li);
        TaskCard(node_1, {
          get item() {
            return $.get(item);
          },
          surface: false,
          get actions() {
            return $$props.actions;
          }
        });
        $.reset(li);
        $.template_effect(
          ($0) => {
            $.set_attribute(li, "data-task-id", $.get(item).id);
            $.set_attribute(li, "data-state", $.get(item).state);
            $.set_class(li, 1, $0);
          },
          [() => $.clsx(slots.item())]
        );
        $.append($$anchor3, li);
      });
      $.reset(ul);
      $.template_effect(
        ($0) => {
          $.set_attribute(ul, "aria-label", $$props.label);
          $.set_class(ul, 1, $0);
        },
        [() => $.clsx(slots.list())]
      );
      $.append($$anchor2, ul);
    };
    var consequent_1 = ($$anchor2) => {
      var fragment = $.comment();
      var node_2 = $.first_child(fragment);
      $.snippet(node_2, () => $$props.empty);
      $.append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      EmptyState($$anchor2, {
        get title() {
          return emptyLabel();
        },
        get description() {
          return $$props.emptyDescription;
        },
        size: "sm"
      });
    };
    $.if(node, ($$render) => {
      if ($.get(tasks).length) $$render(consequent);
      else if ($$props.empty) $$render(consequent_1, 1);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.append($$anchor, div);
  $.pop();
}
export {
  TaskList as default
};
