import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { tick, untrack } from "svelte";
import Button from "./Button.svelte-component.js";
import Input from "./Input.svelte-component.js";
import Icon from "./Icon.svelte-component.js";
import { inlineEdit } from "./inline-edit.variants.js";
import { createInlineEditSession, inlineEditReadValue } from "./core/inline-edit.js";
var root = $.from_html(`<span aria-hidden="true"><!></span>`);
var root_1 = $.from_html(`<p role="alert"> </p>`);
var root_2 = $.from_html(`<form novalidate=""><div><!> <!></div> <!> <!></form> <!>`, 1);
var root_3 = $.from_html(`<p data-saved-value="" role="status"> </p>`);
var root_4 = $.from_html(`<div><span data-inline-edit-value=""><!> <span> </span></span> <!></div> <!>`, 1);
var root_5 = $.from_html(`<div role="group" data-inline-edit=""><span> </span> <!></div>`);
function InlineEdit($$anchor, $$props) {
  const id = $.props_id();
  $.push($$props, true);
  let presentation = $.prop($$props, "presentation", 3, "text"), editVisibility = $.prop($$props, "editVisibility", 3, "always"), savedLabel = $.prop($$props, "savedLabel", 3, "Saved"), inputType = $.prop($$props, "inputType", 3, "text"), value = $.prop($$props, "value", 15), editing = $.prop($$props, "editing", 15), defaultEditing = $.prop($$props, "defaultEditing", 3, false), disabled = $.prop($$props, "disabled", 3, false), required = $.prop($$props, "required", 3, true), emptyLabel = $.prop($$props, "emptyLabel", 3, "Untitled"), editLabel = $.prop($$props, "editLabel", 3, "Edit"), saveLabel = $.prop($$props, "saveLabel", 3, "Save"), cancelLabel = $.prop($$props, "cancelLabel", 3, "Cancel"), requiredMessage = $.prop($$props, "requiredMessage", 3, "Enter a value."), saveErrorMessage = $.prop($$props, "saveErrorMessage", 3, "Could not save. Try again.");
  const styles = $.derived(() => inlineEdit({
    editVisibility: editVisibility(),
    presentation: presentation(),
    withIcon: Boolean($$props.icon)
  }));
  let localEditing = $.state($.proxy(untrack(() => defaultEditing())));
  const active = $.derived(() => editing() ?? $.get(localEditing));
  const initial = untrack(() => value());
  let draftState = $.state($.proxy({ draft: initial, error: "", saving: false }));
  const session = createInlineEditSession(initial, (next) => {
    $.set(draftState, next, true);
  });
  let input = $.state(void 0);
  let readRow = $.state(void 0);
  let previous = { active: false, value: initial };
  let restoreFocus = false;
  $.user_effect(() => {
    const next = { active: $.get(active), value: value() }, was = previous;
    if (next.value !== was.value || next.active !== was.active) session.reset(next.value);
    if (next.active && (!was.active || next.value !== was.value)) void tick().then(() => {
      $.get(input)?.focus();
      $.get(input)?.select();
    });
    if (!next.active && restoreFocus) {
      restoreFocus = false;
      void tick().then(() => $.get(readRow)?.querySelector("button")?.focus());
    }
    previous = next;
  });
  $.user_effect(() => () => session.invalidate());
  function setEditing(next) {
    if (!next) restoreFocus = true;
    editing(next);
    $.set(localEditing, next, true);
    $$props.oneditingchange?.(next);
  }
  async function save(event) {
    event.preventDefault();
    if (disabled()) return;
    const result = await session.save({
      required: required(),
      requiredMessage: requiredMessage(),
      saveErrorMessage: saveErrorMessage(),
      validate: $$props.validate,
      confirm: $$props.onconfirm
    });
    if (result.status === "committed") {
      value(result.value);
      $$props.onvaluechange?.(result.value);
      setEditing(false);
    } else if (result.status === "invalid" || result.status === "failed") {
      await tick();
      $.get(input)?.focus();
    }
  }
  function cancel() {
    if (!session.state.saving) {
      session.reset(value());
      setEditing(false);
    }
  }
  var div = root_5();
  var span = $.child(div);
  var text = $.only_child(span, true);
  var node = $.sibling(span, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var fragment = root_2();
      var form = $.first_child(fragment);
      var div_1 = $.child(form);
      var node_1 = $.child(div_1);
      {
        var consequent = ($$anchor3) => {
          var span_1 = root();
          var node_2 = $.child(span_1);
          Icon(node_2, {
            get icon() {
              return $$props.icon;
            },
            size: "sm",
            color: "current",
            focusable: "false"
          });
          $.reset(span_1);
          $.template_effect(($0) => $.set_class(span_1, 1, $0), [() => $.clsx($.get(styles).inputIcon())]);
          $.append($$anchor3, span_1);
        };
        $.if(node_1, ($$render) => {
          if ($$props.icon) $$render(consequent);
        });
      }
      var node_3 = $.sibling(node_1, 2);
      {
        let $0 = $.derived(() => presentation() === "input" ? "md" : "sm");
        let $1 = $.derived(() => `${id}-label`);
        let $2 = $.derived(() => $.get(draftState).error ? "true" : void 0);
        let $3 = $.derived(() => $.get(draftState).error ? `${id}-error` : void 0);
        let $4 = $.derived(() => disabled() || $.get(draftState).saving);
        let $5 = $.derived(() => $.get(styles).input());
        Input(node_3, {
          get type() {
            return inputType();
          },
          get controlSize() {
            return $.get($0);
          },
          get value() {
            return $.get(draftState).draft;
          },
          onvaluechange: (next) => session.change(String(next ?? "")),
          get "aria-labelledby"() {
            return $.get($1);
          },
          get "aria-invalid"() {
            return $.get($2);
          },
          get "aria-describedby"() {
            return $.get($3);
          },
          get maxlength() {
            return $$props.maxlength;
          },
          get required() {
            return required();
          },
          get disabled() {
            return $.get($4);
          },
          get class() {
            return $.get($5);
          },
          onkeydown: (event) => {
            if (event.key === "Escape" && !event.isComposing && !session.state.saving) {
              event.preventDefault();
              event.stopPropagation();
              cancel();
            }
            if (event.key === "Enter" && event.isComposing) event.preventDefault();
          },
          get ref() {
            return $.get(input);
          },
          set ref($$value) {
            $.set(input, $$value, true);
          }
        });
      }
      $.reset(div_1);
      var node_4 = $.sibling(div_1, 2);
      {
        let $0 = $.derived(() => presentation() === "input" ? "md" : "sm");
        let $1 = $.derived(() => disabled() || $.get(draftState).saving);
        Button(node_4, {
          type: "submit",
          get size() {
            return $.get($0);
          },
          get disabled() {
            return $.get($1);
          },
          get loading() {
            return $.get(draftState).saving;
          },
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_1 = $.text();
            $.template_effect(() => $.set_text(text_1, saveLabel()));
            $.append($$anchor3, text_1);
          },
          $$slots: { default: true }
        });
      }
      var node_5 = $.sibling(node_4, 2);
      {
        let $0 = $.derived(() => presentation() === "input" ? "md" : "sm");
        Button(node_5, {
          variant: "ghost",
          get size() {
            return $.get($0);
          },
          get disabled() {
            return $.get(draftState).saving;
          },
          onclick: cancel,
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_2 = $.text();
            $.template_effect(() => $.set_text(text_2, cancelLabel()));
            $.append($$anchor3, text_2);
          },
          $$slots: { default: true }
        });
      }
      $.reset(form);
      var node_6 = $.sibling(form, 2);
      {
        var consequent_1 = ($$anchor3) => {
          var p = root_1();
          var text_3 = $.only_child(p, true);
          $.template_effect(
            ($0) => {
              $.set_attribute(p, "id", `${id}-error`);
              $.set_class(p, 1, $0);
              $.set_text(text_3, $.get(draftState).error);
            },
            [() => $.clsx($.get(styles).error())]
          );
          $.append($$anchor3, p);
        };
        $.if(node_6, ($$render) => {
          if ($.get(draftState).error) $$render(consequent_1);
        });
      }
      $.template_effect(
        ($0, $1) => {
          $.set_class(form, 1, $0);
          $.set_attribute(form, "aria-labelledby", `${id}-label`);
          $.set_attribute(form, "aria-busy", $.get(draftState).saving);
          $.set_class(div_1, 1, $1);
        },
        [
          () => $.clsx($.get(styles).row()),
          () => $.clsx($.get(styles).field())
        ]
      );
      $.event("submit", form, save);
      $.append($$anchor2, fragment);
    };
    var alternate = ($$anchor2) => {
      var fragment_3 = root_4();
      var div_2 = $.first_child(fragment_3);
      var span_2 = $.child(div_2);
      var node_7 = $.child(span_2);
      {
        var consequent_3 = ($$anchor3) => {
          var span_3 = root();
          var node_8 = $.child(span_3);
          Icon(node_8, {
            get icon() {
              return $$props.icon;
            },
            size: "sm",
            color: "current",
            focusable: "false"
          });
          $.reset(span_3);
          $.template_effect(($0) => $.set_class(span_3, 1, $0), [() => $.clsx($.get(styles).icon())]);
          $.append($$anchor3, span_3);
        };
        $.if(node_7, ($$render) => {
          if ($$props.icon) $$render(consequent_3);
        });
      }
      var span_4 = $.sibling(node_7, 2);
      var text_4 = $.only_child(span_4, true);
      $.reset(span_2);
      var node_9 = $.sibling(span_2, 2);
      {
        let $0 = $.derived(() => presentation() === "input" ? "md" : "sm");
        let $1 = $.derived(() => $.get(styles).edit());
        let $2 = $.derived(() => `${editLabel()} ${$$props.label}`);
        Button(node_9, {
          get size() {
            return $.get($0);
          },
          variant: "ghost",
          get class() {
            return $.get($1);
          },
          get disabled() {
            return disabled();
          },
          get "aria-label"() {
            return $.get($2);
          },
          onclick: () => setEditing(true),
          children: ($$anchor3, $$slotProps) => {
            $.next();
            var text_5 = $.text();
            $.template_effect(() => $.set_text(text_5, editLabel()));
            $.append($$anchor3, text_5);
          },
          $$slots: { default: true }
        });
      }
      $.reset(div_2);
      $.bind_this(div_2, ($$value) => $.set(readRow, $$value), () => $.get(readRow));
      var node_10 = $.sibling(div_2, 2);
      {
        var consequent_4 = ($$anchor3) => {
          var p_1 = root_3();
          var text_6 = $.only_child(p_1);
          $.template_effect(
            ($0) => {
              $.set_attribute(p_1, "id", `${id}-status`);
              $.set_class(p_1, 1, $0);
              $.set_text(text_6, `${savedLabel() ?? ""}${$$props.sourceLabel ? ` \xB7 ${$$props.sourceLabel}` : ""}`);
            },
            [() => $.clsx($.get(styles).status())]
          );
          $.append($$anchor3, p_1);
        };
        $.if(node_10, ($$render) => {
          if (presentation() === "input") $$render(consequent_4);
        });
      }
      $.template_effect(
        ($0, $1, $2, $3) => {
          $.set_class(div_2, 1, $0);
          $.set_class(span_2, 1, $1);
          $.set_class(span_4, 1, $2);
          $.set_text(text_4, $3);
        },
        [
          () => $.clsx($.get(styles).row()),
          () => $.clsx($.get(styles).value()),
          () => $.clsx($.get(styles).readText()),
          () => inlineEditReadValue(value(), inputType(), emptyLabel())
        ]
      );
      $.append($$anchor2, fragment_3);
    };
    $.if(node, ($$render) => {
      if ($.get(active)) $$render(consequent_2);
      else $$render(alternate, -1);
    });
  }
  $.reset(div);
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(div, "aria-labelledby", `${id}-label`);
      $.set_attribute(div, "aria-describedby", presentation() === "input" && !$.get(active) ? `${id}-status` : void 0);
      $.set_class(div, 1, $0);
      $.set_attribute(div, "data-presentation", presentation());
      $.set_attribute(div, "data-state", $.get(active) ? $.get(draftState).saving ? "saving" : "editing" : "saved");
      $.set_attribute(span, "id", `${id}-label`);
      $.set_class(span, 1, $1);
      $.set_text(text, $$props.label);
    },
    [
      () => $.clsx($.get(styles).root({ class: $$props.class })),
      () => $.clsx($.get(styles).label())
    ]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  InlineEdit as default
};
