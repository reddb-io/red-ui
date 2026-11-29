import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { afterFormReset, fileNames } from "./core/native-controls.js";
import Field from "./Field.svelte-component.js";
import Input from "./Input.svelte-component.js";
import { fileInput } from "./file-input.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "help",
  "error",
  "required",
  "id",
  "ref",
  "files",
  "onfileschange",
  "class",
  "fieldClass",
  "multiple",
  "onchange"
]);
var root = $.from_html(`<div data-file-input=""><!> <p aria-live="polite" data-file-name=""><!></p></div>`);
function FileInput($$anchor, $$props) {
  $.push($$props, true);
  let required = $.prop($$props, "required", 3, false), ref = $.prop($$props, "ref", 15), files = $.prop($$props, "files", 15), multiple = $.prop($$props, "multiple", 3, false), rest = $.rest_props($$props, rest_excludes);
  let element = $.state(void 0);
  let selectedNames = $.state($.proxy([]));
  const styles = fileInput();
  function handleChange(event) {
    const input = event.currentTarget;
    files(input.files);
    $.set(selectedNames, fileNames(input.files), true);
    $$props.onfileschange?.(input.files);
    $$props.onchange?.(event);
  }
  $.user_effect(() => {
    if (ref() !== $.get(element)) ref($.get(element));
  });
  $.user_effect(() => {
    if (!$.get(element) || files() === void 0) return;
    if (files() === null) $.get(element).value = "";
    else if ($.get(element).files !== files()) $.get(element).files = files();
    $.set(selectedNames, fileNames(files()), true);
  });
  $.user_effect(() => {
    $$props.form;
    return afterFormReset($.get(element)?.form, () => {
      files(null);
      $.set(selectedNames, [], true);
    });
  });
  var div = root();
  var node = $.child(div);
  {
    const children = ($$anchor2, control = $.noop) => {
      {
        let $02 = $.derived(() => styles.control({ class: $$props.class }));
        Input($$anchor2, $.spread_props(() => rest, control, {
          type: "file",
          get multiple() {
            return multiple();
          },
          onchange: handleChange,
          get class() {
            return $.get($02);
          },
          get ref() {
            return $.get(element);
          },
          set ref($$value) {
            $.set(element, $$value, true);
          }
        }));
      }
    };
    let $0 = $.derived(() => styles.field({ class: $$props.fieldClass }));
    Field(node, {
      get label() {
        return $$props.label;
      },
      get help() {
        return $$props.help;
      },
      get error() {
        return $$props.error;
      },
      get required() {
        return required();
      },
      get id() {
        return $$props.id;
      },
      get class() {
        return $.get($0);
      },
      children,
      $$slots: { default: true }
    });
  }
  var p = $.sibling(node, 2);
  var node_1 = $.child(p);
  {
    var consequent = ($$anchor2) => {
      var text = $.text();
      $.template_effect(($0) => $.set_text(text, $0), [() => $.get(selectedNames).join(", ")]);
      $.append($$anchor2, text);
    };
    var consequent_1 = ($$anchor2) => {
      var text_1 = $.text("No files selected");
      $.append($$anchor2, text_1);
    };
    var alternate = ($$anchor2) => {
      var text_2 = $.text("No file selected");
      $.append($$anchor2, text_2);
    };
    $.if(node_1, ($$render) => {
      if ($.get(selectedNames).length > 0) $$render(consequent);
      else if (multiple()) $$render(consequent_1, 1);
      else $$render(alternate, -1);
    });
  }
  $.reset(p);
  $.reset(div);
  $.template_effect(
    ($0, $1) => {
      $.set_class(div, 1, $0);
      $.set_class(p, 1, $1);
    },
    [() => $.clsx(styles.root()), () => $.clsx(styles.filename())]
  );
  $.append($$anchor, div);
  $.pop();
}
export {
  FileInput as default
};
