import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { createModalController } from "./core/modal.js";
import { untrack } from "svelte";
import { button } from "./button.variants.js";
import { dialog as dialogAppearance, dialogClose } from "./dialog.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "triggerLabel",
  "title",
  "description",
  "header",
  "trigger",
  "children",
  "actions",
  "initialFocus",
  "showClose",
  "open",
  "onopenchange",
  "dismissible",
  "size",
  "class"
]);
var root = $.from_html(`<button type="button" data-dialog-trigger="" aria-haspopup="dialog"><!></button>`);
var root_1 = $.from_html(`<div data-dialog-header="" class="shrink-0"><!></div>`);
var root_2 = $.from_html(`<p data-dialog-description="" class="mt-[var(--reddb-spatial-gap-sm)] text-ink-muted"> </p>`);
var root_3 = $.from_html(`<button type="button" data-dialog-close=""><span aria-hidden="true">\xD7</span></button>`);
var root_4 = $.from_html(`<div data-dialog-body=""><!></div>`);
var root_5 = $.from_html(`<div data-dialog-actions=""><!></div>`);
var root_6 = $.from_html(`<!> <dialog><h2 data-dialog-title=""> </h2> <!> <!> <!> <!> <!></dialog>`, 1);
function Dialog($$anchor, $$props) {
  const uid = $.props_id();
  $.push($$props, true);
  let initialFocus = $.prop($$props, "initialFocus", 3, "body"), showClose = $.prop($$props, "showClose", 3, true), open = $.prop($$props, "open", 15, false), dismissible = $.prop($$props, "dismissible", 3, true), size = $.prop($$props, "size", 3, "md"), rest = $.rest_props($$props, rest_excludes);
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-description`;
  let dialog = $.state(void 0);
  let controller = $.state(void 0);
  $.user_effect(() => {
    if (!$.get(dialog)) return;
    const next = createModalController($.get(dialog), {
      initialFocus: () => initialFocus(),
      dismissible: () => dismissible(),
      requestOpen: setOpen
    });
    $.set(controller, next, true);
    return () => next.destroy();
  });
  function apply(next) {
    $.get(controller)?.sync(next);
  }
  function setOpen(next) {
    const changed = open() !== next;
    open(next);
    apply(next);
    if (changed) $$props.onopenchange?.(next);
  }
  function close() {
    setOpen(false);
  }
  $.user_effect(() => {
    const wanted = open();
    const lifecycle = $.get(controller);
    untrack(() => lifecycle?.sync(wanted));
  });
  var fragment = root_6();
  var node = $.first_child(fragment);
  {
    var consequent_1 = ($$anchor2) => {
      var button_1 = root();
      var node_1 = $.child(button_1);
      {
        var consequent = ($$anchor3) => {
          var fragment_1 = $.comment();
          var node_2 = $.first_child(fragment_1);
          $.snippet(node_2, () => $$props.trigger);
          $.append($$anchor3, fragment_1);
        };
        var alternate = ($$anchor3) => {
          var text = $.text();
          $.template_effect(() => $.set_text(text, $$props.triggerLabel));
          $.append($$anchor3, text);
        };
        $.if(node_1, ($$render) => {
          if ($$props.trigger) $$render(consequent);
          else $$render(alternate, -1);
        });
      }
      $.reset(button_1);
      $.template_effect(
        ($0) => {
          $.set_attribute(button_1, "aria-label", $$props.triggerLabel);
          $.set_attribute(button_1, "aria-expanded", open());
          $.set_class(button_1, 1, $0);
        },
        [() => $.clsx(button({ variant: "secondary", size: "sm" }))]
      );
      $.delegated("click", button_1, () => setOpen(true));
      $.append($$anchor2, button_1);
    };
    $.if(node, ($$render) => {
      if ($$props.triggerLabel) $$render(consequent_1);
    });
  }
  var dialog_1 = $.sibling(node, 2);
  $.attribute_effect(
    dialog_1,
    ($0) => ({
      ...rest,
      "aria-modal": "true",
      "aria-labelledby": titleId,
      "aria-describedby": $$props.description ? descriptionId : void 0,
      class: $0,
      tabindex: "-1"
    }),
    [
      () => dialogAppearance({
        size: size(),
        class: [
          $$props.header ? "open:flex open:flex-col overflow-hidden" : "",
          $$props.class
        ].filter(Boolean).join(" ")
      })
    ]
  );
  var h2 = $.child(dialog_1);
  var text_1 = $.only_child(h2, true);
  var node_3 = $.sibling(h2, 2);
  {
    var consequent_2 = ($$anchor2) => {
      var div = root_1();
      var node_4 = $.child(div);
      $.snippet(node_4, () => $$props.header, () => ({ close }));
      $.reset(div);
      $.append($$anchor2, div);
    };
    $.if(node_3, ($$render) => {
      if ($$props.header) $$render(consequent_2);
    });
  }
  var node_5 = $.sibling(node_3, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var p = root_2();
      var text_2 = $.only_child(p, true);
      $.template_effect(() => {
        $.set_attribute(p, "id", descriptionId);
        $.set_text(text_2, $$props.description);
      });
      $.append($$anchor2, p);
    };
    $.if(node_5, ($$render) => {
      if ($$props.description) $$render(consequent_3);
    });
  }
  var node_6 = $.sibling(node_5, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var button_2 = root_3();
      $.template_effect(
        ($0) => {
          $.set_attribute(button_2, "aria-label", `Close ${$$props.title}`);
          $.set_class(button_2, 1, $0);
        },
        [
          () => $.clsx(button({ variant: "ghost", size: "sm", class: dialogClose() }))
        ]
      );
      $.delegated("click", button_2, close);
      $.append($$anchor2, button_2);
    };
    $.if(node_6, ($$render) => {
      if (showClose() && !$$props.header) $$render(consequent_4);
    });
  }
  var node_7 = $.sibling(node_6, 2);
  {
    var consequent_5 = ($$anchor2) => {
      var div_1 = root_4();
      var node_8 = $.child(div_1);
      $.snippet(node_8, () => $$props.children);
      $.reset(div_1);
      $.template_effect(() => $.set_class(div_1, 1, $.clsx($$props.header ? "min-h-0 flex-1 overflow-y-auto" : "mt-[var(--reddb-spatial-gap-lg)]")));
      $.append($$anchor2, div_1);
    };
    $.if(node_7, ($$render) => {
      if ($$props.children) $$render(consequent_5);
    });
  }
  var node_9 = $.sibling(node_7, 2);
  {
    var consequent_6 = ($$anchor2) => {
      var div_2 = root_5();
      var node_10 = $.child(div_2);
      $.snippet(node_10, () => $$props.actions, () => ({ close }));
      $.reset(div_2);
      $.append($$anchor2, div_2);
    };
    $.if(node_9, ($$render) => {
      if ($$props.actions) $$render(consequent_6);
    });
  }
  $.reset(dialog_1);
  $.bind_this(dialog_1, ($$value) => $.set(dialog, $$value), () => $.get(dialog));
  $.template_effect(() => {
    $.set_attribute(h2, "id", titleId);
    $.set_class(h2, 1, $.clsx([
      $$props.header ? "sr-only" : "text-heading",
      showClose() && "pr-[var(--reddb-spatial-control-height-md)]"
    ]));
    $.set_text(text_1, $$props.title);
  });
  $.append($$anchor, fragment);
  $.pop();
}
$.delegate(["click"]);
export {
  Dialog as default
};
