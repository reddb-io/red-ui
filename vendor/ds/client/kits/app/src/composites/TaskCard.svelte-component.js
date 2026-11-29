import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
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
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<span aria-hidden="true"> </span>`);
var root_2 = $.from_html(`<div><!><!></div>`);
var root_3 = $.from_html(`<span> </span>`);
var root_4 = $.from_html(`<div><!></div>`);
var root_5 = $.from_html(`<div data-task-card=""><div><p><!></p> <!></div> <!> <!> <!> <!> <!></div>`);
function TaskCard($$anchor, $$props) {
  $.push($$props, true);
  let surface = $.prop($$props, "surface", 3, true);
  const task = $.derived(() => validateTasks([$$props.item])[0]);
  const slots = taskList();
  const frame = operational();
  var div = root_5();
  var div_1 = $.child(div);
  var p = $.child(div_1);
  var node = $.child(p);
  {
    var consequent = ($$anchor2) => {
      Link($$anchor2, {
        get href() {
          return $.get(task).href;
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text = $.text();
          $.template_effect(() => $.set_text(text, $.get(task).title));
          $.append($$anchor3, text);
        },
        $$slots: { default: true }
      });
    };
    var alternate = ($$anchor2) => {
      var text_1 = $.text();
      $.template_effect(() => $.set_text(text_1, $.get(task).title));
      $.append($$anchor2, text_1);
    };
    $.if(node, ($$render) => {
      if ($.get(task).href) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  $.reset(p);
  var node_1 = $.sibling(p, 2);
  {
    let $0 = $.derived(() => $.get(task).stateLabel ?? TASK_STATE_LABELS[$.get(task).state]);
    let $1 = $.derived(() => $.get(task).tone ?? TASK_STATE_TONES[$.get(task).state]);
    StatusIndicator(node_1, {
      get label() {
        return $.get($0);
      },
      get tone() {
        return $.get($1);
      }
    });
  }
  $.reset(div_1);
  var node_2 = $.sibling(div_1, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var p_1 = root();
      var text_2 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_text(text_2, $.get(task).description);
        },
        [() => $.clsx(slots.description())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_2, ($$render) => {
      if ($.get(task).description) $$render(consequent_1);
    });
  }
  var node_3 = $.sibling(node_2, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var div_2 = root_2();
      var node_4 = $.child(div_2);
      {
        let $0 = $.derived(() => `${$.get(task).title} progress`);
        let $1 = $.derived(() => $.get(task).progressLabel ? () => $.get(task).progressLabel : void 0);
        Progress(node_4, {
          get label() {
            return $.get($0);
          },
          get value() {
            return $.get(task).progress;
          },
          get formatValue() {
            return $.get($1);
          },
          class: "min-w-0 flex-1"
        });
      }
      var node_5 = $.sibling(node_4);
      {
        var consequent_2 = ($$anchor3) => {
          var span = root_1();
          var text_3 = $.only_child(span, true);
          $.template_effect(
            ($0, $1) => {
              $.set_class(span, 1, $0);
              $.set_text(text_3, $1);
            },
            [
              () => $.clsx(slots.reading()),
              () => $.get(task).progressLabel ?? formatPercent(normalizeRange($.get(task).progress, 0, 100))
            ]
          );
          $.append($$anchor3, span);
        };
        $.if(node_5, ($$render) => {
          if ($.get(task).progress !== null) $$render(consequent_2);
        });
      }
      $.reset(div_2);
      $.template_effect(($0) => $.set_class(div_2, 1, $0), [() => $.clsx(slots.progress())]);
      $.append($$anchor2, div_2);
    };
    $.if(node_3, ($$render) => {
      if ($.get(task).progress !== void 0) $$render(consequent_3);
    });
  }
  var node_6 = $.sibling(node_3, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var div_3 = root_2();
      var node_7 = $.child(div_3);
      {
        var consequent_4 = ($$anchor3) => {
          var span_1 = root_3();
          var text_4 = $.only_child(span_1, true);
          $.template_effect(() => $.set_text(text_4, $.get(task).worker));
          $.append($$anchor3, span_1);
        };
        $.if(node_7, ($$render) => {
          if ($.get(task).worker) $$render(consequent_4);
        });
      }
      var node_8 = $.sibling(node_7);
      {
        var consequent_5 = ($$anchor3) => {
          var span_2 = root_3();
          var text_5 = $.only_child(span_2, true);
          $.template_effect(() => $.set_text(text_5, $.get(task).estimate));
          $.append($$anchor3, span_2);
        };
        $.if(node_8, ($$render) => {
          if ($.get(task).estimate) $$render(consequent_5);
        });
      }
      $.reset(div_3);
      $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx(slots.context())]);
      $.append($$anchor2, div_3);
    };
    $.if(node_6, ($$render) => {
      if ($.get(task).worker || $.get(task).estimate) $$render(consequent_6);
    });
  }
  var node_9 = $.sibling(node_6, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var p_2 = root();
      var text_6 = $.only_child(p_2, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_2, 1, $0);
          $.set_text(text_6, $.get(task).reason);
        },
        [() => $.clsx(slots.reason())]
      );
      $.append($$anchor2, p_2);
    };
    $.if(node_9, ($$render) => {
      if ($.get(task).reason) $$render(consequent_7);
    });
  }
  var node_10 = $.sibling(node_9, 2);
  {
    var consequent_8 = ($$anchor2) => {
      var div_4 = root_4();
      var node_11 = $.child(div_4);
      $.snippet(node_11, () => $$props.actions, () => $.get(task));
      $.reset(div_4);
      $.template_effect(($0) => $.set_class(div_4, 1, $0), [() => $.clsx(slots.actions())]);
      $.append($$anchor2, div_4);
    };
    $.if(node_10, ($$render) => {
      if ($$props.actions) $$render(consequent_8);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_attribute(div, "data-state", $.get(task).state);
      $.set_class(div, 1, $0);
      $.set_class(div_1, 1, $1);
      $.set_class(p, 1, $2);
    },
    [
      () => $.clsx([surface() ? frame.root() : "", frame.body(), $$props.class].filter(Boolean).join(" ")),
      () => $.clsx(slots.header()),
      () => $.clsx(slots.title())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  TaskCard as default
};
