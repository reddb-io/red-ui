import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { field } from "./field.variants.js";
import { fieldAssociation } from "./core/field.js";
import Label from "./Label.svelte-component.js";
import { setFieldContext, warnA11y } from "./a11y.js";
var root = $.from_html(`<span aria-hidden="true">*</span><span class="sr-only">(required)</span>`, 1);
var root_1 = $.from_html(` <!>`, 1);
var root_2 = $.from_html(`<p> </p>`);
var root_3 = $.from_html(`<p role="alert"> </p>`);
var root_4 = $.from_html(`<div><!> <!> <!> <!> <!></div>`);
function Field($$anchor, $$props) {
  const generatedId = $.props_id();
  $.push($$props, true);
  const required = $.prop($$props, "required", 3, false), layout = $.prop($$props, "layout", 3, "stacked");
  const controlId = $.derived(() => $$props.id ?? `${generatedId}-control`);
  const association = $.derived(() => fieldAssociation({
    id: $.get(controlId),
    help: $$props.help,
    error: $$props.error,
    required: required()
  }));
  const helpId = $.derived(() => $.get(association).helpId);
  const errorId = $.derived(() => $.get(association).errorId);
  const control = $.derived(() => $.get(association).control);
  const styles = $.derived(() => field({ layout: layout() }));
  setFieldContext({
    get label() {
      return $$props.label;
    }
  });
  $.user_effect(() => {
    if (!$$props.label?.trim()) warnA11y("Field", "has an empty `label`, so its control has no accessible name", "Give the Field a visible `label`.");
  });
  var div = root_4();
  var node = $.child(div);
  {
    var consequent = ($$anchor2) => {
      var fragment = $.comment();
      var node_1 = $.first_child(fragment);
      $.snippet(node_1, () => $$props.children, () => $.get(control));
      $.append($$anchor2, fragment);
    };
    $.if(node, ($$render) => {
      if (layout() === "inline") $$render(consequent);
    });
  }
  var node_2 = $.sibling(node, 2);
  {
    let $0 = $.derived(() => $.get(styles).label());
    Label(node_2, {
      get class() {
        return $.get($0);
      },
      get for() {
        return $.get(controlId);
      },
      children: ($$anchor2, $$slotProps) => {
        $.next();
        var fragment_1 = root_1();
        var text = $.first_child(fragment_1, true);
        var node_3 = $.sibling(text);
        {
          var consequent_1 = ($$anchor3) => {
            var fragment_2 = root();
            var span = $.first_child(fragment_2);
            $.next();
            $.template_effect(($02) => $.set_class(span, 1, $02), [() => $.clsx($.get(styles).required())]);
            $.append($$anchor3, fragment_2);
          };
          $.if(node_3, ($$render) => {
            if (required()) $$render(consequent_1);
          });
        }
        $.template_effect(() => $.set_text(text, $$props.label));
        $.append($$anchor2, fragment_1);
      },
      $$slots: { default: true }
    });
  }
  var node_4 = $.sibling(node_2, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var fragment_3 = $.comment();
      var node_5 = $.first_child(fragment_3);
      $.snippet(node_5, () => $$props.children, () => $.get(control));
      $.append($$anchor2, fragment_3);
    };
    $.if(node_4, ($$render) => {
      if (layout() !== "inline") $$render(consequent_2);
    });
  }
  var node_6 = $.sibling(node_4, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var p = root_2();
      var text_1 = $.only_child(p, true);
      $.template_effect(
        ($0) => {
          $.set_class(p, 1, $0);
          $.set_attribute(p, "id", $.get(helpId));
          $.set_text(text_1, $$props.help);
        },
        [() => $.clsx($.get(styles).help())]
      );
      $.append($$anchor2, p);
    };
    $.if(node_6, ($$render) => {
      if ($$props.help) $$render(consequent_3);
    });
  }
  var node_7 = $.sibling(node_6, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p_1 = root_3();
      var text_2 = $.only_child(p_1, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_1, 1, $0);
          $.set_attribute(p_1, "id", $.get(errorId));
          $.set_text(text_2, $$props.error);
        },
        [() => $.clsx($.get(styles).error())]
      );
      $.append($$anchor2, p_1);
    };
    $.if(node_7, ($$render) => {
      if ($$props.error) $$render(consequent_4);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0) => {
      $.set_class(div, 1, $0);
      $.set_attribute(div, "data-field-layout", layout());
      $.set_attribute(div, "data-field-invalid", $$props.error ? "true" : void 0);
    },
    [() => $.clsx($.get(styles).root({ class: $$props.class }))]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  Field as default
};
