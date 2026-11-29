import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Label } from "@reddb-io/design-system/base";
import { settingsRowAssociation } from "../core/settings-row.js";
import { settingsRow } from "./settings-row.variants.js";
var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<span aria-hidden="true">*</span><span class="sr-only">(required)</span>`, 1);
var root_2 = $.from_html(`<span><span> </span><!></span><!>`, 1);
var root_3 = $.from_html(`<p><span><span> </span><!></span></p>`);
var root_4 = $.from_html(`<p> </p>`);
var root_5 = $.from_html(`<p role="alert"> </p>`);
var root_6 = $.from_html(`<div data-settings-row-control=""><!></div>`);
var root_7 = $.from_html(`<div data-settings-row-actions=""><!></div>`);
var root_8 = $.from_html(`<div><!> <!></div>`);
var root_9 = $.from_html(`<div data-settings-row-actions="" data-wide=""><!></div>`);
var root_10 = $.from_html(`<div data-settings-row="" role="group"><div><div><!> <!> <!></div> <!></div> <!></div>`);
function SettingsRow($$anchor, $$props) {
  const generated = $.props_id();
  $.push($$props, true);
  let wide = $.prop($$props, "wide", 3, false), required = $.prop($$props, "required", 3, false);
  const association = $.derived(() => settingsRowAssociation({
    label: $$props.label,
    description: $$props.description,
    error: $$props.error,
    required: required(),
    id: $$props.id ?? `${generated}-control`
  }));
  const styles = settingsRow();
  var div = root_10();
  var div_1 = $.child(div);
  var div_2 = $.child(div_1);
  var node = $.child(div_2);
  {
    var consequent_2 = ($$anchor2) => {
      {
        let $0 = $.derived(() => styles.label());
        Label($$anchor2, {
          get id() {
            return $.get(association).labelId;
          },
          get for() {
            return $.get(association).control.id;
          },
          get class() {
            return $.get($0);
          },
          children: ($$anchor3, $$slotProps) => {
            var fragment_1 = root_2();
            var span = $.first_child(fragment_1);
            var span_1 = $.child(span);
            var text = $.only_child(span_1, true);
            var node_1 = $.sibling(span_1);
            {
              var consequent = ($$anchor4) => {
                var span_2 = root();
                var text_1 = $.only_child(span_2, true);
                $.template_effect(
                  ($02) => {
                    $.set_class(span_2, 1, $02);
                    $.set_text(text_1, $$props.hint);
                  },
                  [() => $.clsx(styles.hint())]
                );
                $.append($$anchor4, span_2);
              };
              $.if(node_1, ($$render) => {
                if ($$props.hint) $$render(consequent);
              });
            }
            $.reset(span);
            var node_2 = $.sibling(span);
            {
              var consequent_1 = ($$anchor4) => {
                var fragment_2 = root_1();
                var span_3 = $.first_child(fragment_2);
                $.next();
                $.template_effect(($02) => $.set_class(span_3, 1, $02), [() => $.clsx(styles.required())]);
                $.append($$anchor4, fragment_2);
              };
              $.if(node_2, ($$render) => {
                if (required()) $$render(consequent_1);
              });
            }
            $.template_effect(
              ($02) => {
                $.set_class(span, 1, $02);
                $.set_text(text, $$props.label);
              },
              [() => $.clsx(styles.heading())]
            );
            $.append($$anchor3, fragment_1);
          },
          $$slots: { default: true }
        });
      }
    };
    var alternate = ($$anchor2) => {
      var p = root_3();
      var span_4 = $.child(p);
      var span_5 = $.child(span_4);
      var text_2 = $.only_child(span_5, true);
      var node_3 = $.sibling(span_5);
      {
        var consequent_3 = ($$anchor3) => {
          var span_6 = root();
          var text_3 = $.only_child(span_6, true);
          $.template_effect(
            ($0) => {
              $.set_class(span_6, 1, $0);
              $.set_text(text_3, $$props.hint);
            },
            [() => $.clsx(styles.hint())]
          );
          $.append($$anchor3, span_6);
        };
        $.if(node_3, ($$render) => {
          if ($$props.hint) $$render(consequent_3);
        });
      }
      $.reset(span_4);
      $.reset(p);
      $.template_effect(
        ($0, $1) => {
          $.set_attribute(p, "id", $.get(association).labelId);
          $.set_class(p, 1, $0);
          $.set_class(span_4, 1, $1);
          $.set_text(text_2, $$props.label);
        },
        [() => $.clsx(styles.label()), () => $.clsx(styles.heading())]
      );
      $.append($$anchor2, p);
    };
    $.if(node, ($$render) => {
      if ($$props.children) $$render(consequent_2);
      else $$render(alternate, -1);
    });
  }
  var node_4 = $.sibling(node, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p_1 = root_4();
      var text_4 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_attribute(p_1, "id", $.get(association).helpId);
          $.set_class(p_1, 1, $0);
          $.set_text(text_4, $$props.description);
        },
        [() => $.clsx(styles.description())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_4, ($$render) => {
      if ($$props.description) $$render(consequent_4);
    });
  }
  var node_5 = $.sibling(node_4, 2);
  {
    var consequent_5 = ($$anchor2) => {
      var p_2 = root_5();
      var text_5 = $.only_child(p_2, true);
      $.template_effect(
        ($0) => {
          $.set_attribute(p_2, "id", $.get(association).errorId);
          $.set_class(p_2, 1, $0);
          $.set_text(text_5, $$props.error);
        },
        [() => $.clsx(styles.error())]
      );
      $.append($$anchor2, p_2);
    };
    $.if(node_5, ($$render) => {
      if ($$props.error) $$render(consequent_5);
    });
  }
  $.reset(div_2);
  var node_6 = $.sibling(div_2, 2);
  {
    var consequent_8 = ($$anchor2) => {
      var div_3 = root_8();
      var node_7 = $.child(div_3);
      {
        var consequent_6 = ($$anchor3) => {
          var div_4 = root_6();
          var node_8 = $.child(div_4);
          $.snippet(node_8, () => $$props.children, () => $.get(association).control);
          $.reset(div_4);
          $.template_effect(($0) => $.set_class(div_4, 1, $0), [() => $.clsx(styles.control())]);
          $.append($$anchor3, div_4);
        };
        $.if(node_7, ($$render) => {
          if ($$props.children) $$render(consequent_6);
        });
      }
      var node_9 = $.sibling(node_7, 2);
      {
        var consequent_7 = ($$anchor3) => {
          var div_5 = root_7();
          var node_10 = $.child(div_5);
          $.snippet(node_10, () => $$props.actions);
          $.reset(div_5);
          $.template_effect(($0) => $.set_class(div_5, 1, $0), [() => $.clsx(styles.actions())]);
          $.append($$anchor3, div_5);
        };
        $.if(node_9, ($$render) => {
          if ($$props.actions && !wide()) $$render(consequent_7);
        });
      }
      $.reset(div_3);
      $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx(styles.end())]);
      $.append($$anchor2, div_3);
    };
    $.if(node_6, ($$render) => {
      if ($$props.children || $$props.actions && !wide()) $$render(consequent_8);
    });
  }
  $.reset(div_1);
  var node_11 = $.sibling(div_1, 2);
  {
    var consequent_9 = ($$anchor2) => {
      var div_6 = root_9();
      var node_12 = $.child(div_6);
      $.snippet(node_12, () => $$props.actions);
      $.reset(div_6);
      $.template_effect(($0) => $.set_class(div_6, 1, $0), [() => $.clsx(styles.wideActions())]);
      $.append($$anchor2, div_6);
    };
    $.if(node_11, ($$render) => {
      if ($$props.actions && wide()) $$render(consequent_9);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1, $2) => {
      $.set_class(div, 1, $0);
      $.set_attribute(div, "aria-labelledby", $.get(association).labelId);
      $.set_class(div_1, 1, $1);
      $.set_class(div_2, 1, $2);
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => $.clsx(styles.row()),
      () => $.clsx(styles.copy({
        class: wide() && !$$props.children ? "@sm/settings-row:col-span-2" : void 0
      }))
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  SettingsRow as default
};
