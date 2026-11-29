import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, Heading, Input, Tabs } from "@reddb-io/design-system/base";
import { tick } from "svelte";
import { quietControl, warnDeprecated } from "@reddb-io/design-system/base";
import { filterDocuments, presentDocument, visibleDocumentIndex } from "./document.js";
import {
  documentBody,
  documentFields,
  documentRaw,
  extractDocumentSummary,
  filterDocuments as filterDocuments2,
  formatDocumentValue,
  visibleDocumentIndex as visibleDocumentIndex2,
  presentDocument as presentDocument2
} from "./document.js";
var root = $.from_html(`<span class="block truncate text-sm text-ink-muted"> </span>`);
var root_1 = $.from_html(`<button type="button" role="option"><span class="block font-medium"> </span> <!></button>`);
var root_2 = $.from_html(`<div role="listbox" class="max-h-full overflow-y-auto p-[var(--reddb-spatial-inset-sm)]"></div>`);
var root_3 = $.from_html(`<p class="m-0">No documents match.</p> <!>`, 1);
var root_4 = $.from_html(`<div data-document-empty="" class="px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-inset-md)] text-sm text-ink-muted"><!></div>`);
var root_5 = $.from_html(`<p class="m-0 truncate text-sm text-ink-muted"> </p>`);
var root_6 = $.from_html(`<div data-document-body="" class="whitespace-pre-wrap break-words"> </div>`);
var root_7 = $.from_html(`<div data-document-field="" class="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-[var(--reddb-spatial-gap-md)] border-b border-muted py-[var(--reddb-spatial-inset-sm)]"><dt class="font-medium"> </dt><dd class="m-0 min-w-0 whitespace-pre-wrap break-words font-mono text-sm"> </dd></div>`);
var root_8 = $.from_html(`<dl class="m-0 grid gap-[var(--reddb-spatial-gap-sm)]"></dl>`);
var root_9 = $.from_html(`<pre data-document-raw="" class="m-0 min-w-max whitespace-pre font-mono text-sm"> </pre>`);
var root_10 = $.from_html(`<p class="m-0 text-ink-muted">Select a document to inspect it.</p>`);
var root_11 = $.from_html(`<section data-document-viewer=""><div data-document-panes="" class="grid min-h-0 grid-cols-1 @2xl/document-viewer:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"><div class="min-w-0 border-b border-muted @2xl/document-viewer:border-r"><div class="border-b border-muted p-[var(--reddb-spatial-inset-sm)]"><!></div> <!></div> <div class="min-w-0"><div class="border-b border-muted p-[var(--reddb-spatial-inset-md)]"><!> <!></div> <!></div></div></section>`);
function DocumentViewer($$anchor, $$props) {
  $.push($$props, true);
  let present = $.prop($$props, "present", 3, presentDocument), label = $.prop($$props, "label", 3, "Documents"), className = $.prop($$props, "class", 3, "");
  let query = $.state("");
  let filterInput = $.state(void 0);
  let localSelected = $.state(0);
  let localMode = $.state("body");
  const items = $.derived(() => filterDocuments($$props.documents, $.get(query), present()));
  const activeMode = $.derived(() => $$props.mode ?? $.get(localMode));
  const activeIndex = $.derived(() => visibleDocumentIndex($.get(items), resolveSelectedIndex($$props.selected === void 0 ? $.get(localSelected) : $$props.selected)));
  const activeDocument = $.derived(() => $.get(activeIndex) === null ? void 0 : $$props.documents[$.get(activeIndex)]);
  const activePresentation = $.derived(() => $.get(activeDocument) && $.get(activeIndex) !== null ? present()($.get(activeDocument), $.get(activeIndex)) : void 0);
  const activeSummary = $.derived(() => $.get(activePresentation)?.summary);
  function resolveSelectedIndex(selected) {
    if (selected === null) return null;
    if (typeof selected === "number") {
      return selected >= 0 && selected < $$props.documents.length ? selected : null;
    }
    const index = $$props.documents.findIndex((document, documentIndex) => present()(document, documentIndex).summary.id === selected);
    return index < 0 ? null : index;
  }
  function clearFilter() {
    $.set(query, "");
    void tick().then(() => $.get(filterInput)?.focus());
  }
  function select(item) {
    $.set(localSelected, item.index, true);
    $$props.onselect?.(item.document, item.index);
    $$props.onSelected?.(item.document, item.index);
  }
  function setMode(mode) {
    $.set(localMode, mode, true);
    $$props.onmodechange?.(mode);
    $$props.onMode?.(mode);
  }
  $.user_effect(() => {
    if ($$props.onSelected) warnDeprecated("DocumentViewer", "onSelected", "onselect");
    if ($$props.onMode) warnDeprecated("DocumentViewer", "onMode", "onmodechange");
  });
  const modes = [
    { value: "body", label: "Body" },
    { value: "fields", label: "Fields" },
    { value: "raw", label: "Raw" }
  ];
  var section = root_11();
  var div = $.child(section);
  var div_1 = $.child(div);
  var div_2 = $.child(div_1);
  var node = $.child(div_2);
  Input(node, {
    "aria-label": "Filter documents",
    type: "search",
    placeholder: "Filter documents",
    class: "w-full",
    get value() {
      return $.get(query);
    },
    set value($$value) {
      $.set(query, $$value, true);
    },
    get ref() {
      return $.get(filterInput);
    },
    set ref($$value) {
      $.set(filterInput, $$value, true);
    }
  });
  $.reset(div_2);
  var node_1 = $.sibling(div_2, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var div_3 = root_2();
      $.each(div_3, 21, () => $.get(items), (item) => item.index, ($$anchor3, item) => {
        var button = root_1();
        var span = $.child(button);
        var text = $.only_child(span, true);
        var node_2 = $.sibling(span, 2);
        {
          var consequent = ($$anchor4) => {
            var span_1 = root();
            var text_1 = $.only_child(span_1, true);
            $.template_effect(() => $.set_text(text_1, $.get(item).summary.subtitle));
            $.append($$anchor4, span_1);
          };
          $.if(node_2, ($$render) => {
            if ($.get(item).summary.subtitle) $$render(consequent);
          });
        }
        $.reset(button);
        $.template_effect(
          ($0) => {
            $.set_attribute(button, "aria-selected", $.get(item).index === $.get(activeIndex));
            $.set_class(button, 1, $0);
            $.set_text(text, $.get(item).summary.title);
          },
          [
            () => $.clsx(quietControl({
              ink: "foreground",
              selected: $.get(item).index === $.get(activeIndex),
              class: "block w-full rounded-md px-[var(--reddb-spatial-inset-sm)] py-[var(--reddb-spatial-inset-sm)] text-left"
            }))
          ]
        );
        $.delegated("click", button, () => select($.get(item)));
        $.append($$anchor3, button);
      });
      $.reset(div_3);
      $.template_effect(() => $.set_attribute(div_3, "aria-label", `${label()} list`));
      $.append($$anchor2, div_3);
    };
    var alternate_1 = ($$anchor2) => {
      var div_4 = root_4();
      var node_3 = $.child(div_4);
      {
        var consequent_2 = ($$anchor3) => {
          var fragment = $.comment();
          var node_4 = $.first_child(fragment);
          $.snippet(node_4, () => $$props.empty, () => ({ clear: clearFilter }));
          $.append($$anchor3, fragment);
        };
        var alternate = ($$anchor3) => {
          var fragment_1 = root_3();
          var node_5 = $.sibling($.first_child(fragment_1), 2);
          {
            var consequent_3 = ($$anchor4) => {
              Button($$anchor4, {
                size: "sm",
                onclick: clearFilter,
                children: ($$anchor5, $$slotProps) => {
                  $.next();
                  var text_2 = $.text("Clear filter");
                  $.append($$anchor5, text_2);
                },
                $$slots: { default: true }
              });
            };
            $.if(node_5, ($$render) => {
              if ($.get(query)) $$render(consequent_3);
            });
          }
          $.append($$anchor3, fragment_1);
        };
        $.if(node_3, ($$render) => {
          if ($$props.empty) $$render(consequent_2);
          else $$render(alternate, -1);
        });
      }
      $.reset(div_4);
      $.append($$anchor2, div_4);
    };
    $.if(node_1, ($$render) => {
      if ($.get(items).length) $$render(consequent_1);
      else $$render(alternate_1, -1);
    });
  }
  $.reset(div_1);
  var div_5 = $.sibling(div_1, 2);
  var div_6 = $.child(div_5);
  var node_6 = $.child(div_6);
  Heading(node_6, {
    level: 2,
    role: "heading",
    "data-document-title": true,
    class: "m-0 truncate",
    children: ($$anchor2, $$slotProps) => {
      $.next();
      var text_3 = $.text();
      $.template_effect(() => $.set_text(text_3, $.get(activeSummary)?.title ?? "No document selected"));
      $.append($$anchor2, text_3);
    },
    $$slots: { default: true }
  });
  var node_7 = $.sibling(node_6, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p = root_5();
      var text_4 = $.only_child(p, true);
      $.template_effect(() => $.set_text(text_4, $.get(activeSummary).subtitle));
      $.append($$anchor2, p);
    };
    $.if(node_7, ($$render) => {
      if ($.get(activeSummary)?.subtitle) $$render(consequent_4);
    });
  }
  $.reset(div_6);
  var node_8 = $.sibling(div_6, 2);
  {
    const children = ($$anchor2, $$arg0) => {
      let value = () => ($$arg0?.()).value;
      var fragment_4 = $.comment();
      var node_9 = $.first_child(fragment_4);
      {
        var consequent_7 = ($$anchor3) => {
          var fragment_5 = $.comment();
          var node_10 = $.first_child(fragment_5);
          {
            var consequent_5 = ($$anchor4) => {
              var div_7 = root_6();
              var text_5 = $.only_child(div_7, true);
              $.template_effect(() => $.set_text(text_5, $.get(activePresentation).body));
              $.append($$anchor4, div_7);
            };
            var consequent_6 = ($$anchor4) => {
              var dl = root_8();
              $.each(dl, 21, () => $.get(activePresentation).fields, (field) => field.key, ($$anchor5, field) => {
                var div_8 = root_7();
                var dt = $.child(div_8);
                var text_6 = $.only_child(dt, true);
                var dd = $.sibling(dt);
                var text_7 = $.only_child(dd, true);
                $.reset(div_8);
                $.template_effect(() => {
                  $.set_text(text_6, $.get(field).key);
                  $.set_text(text_7, $.get(field).text);
                });
                $.append($$anchor5, div_8);
              });
              $.reset(dl);
              $.append($$anchor4, dl);
            };
            var alternate_2 = ($$anchor4) => {
              var pre = root_9();
              var text_8 = $.only_child(pre, true);
              $.template_effect(() => $.set_text(text_8, $.get(activePresentation).raw));
              $.append($$anchor4, pre);
            };
            $.if(node_10, ($$render) => {
              if (value() === "body") $$render(consequent_5);
              else if (value() === "fields") $$render(consequent_6, 1);
              else $$render(alternate_2, -1);
            });
          }
          $.append($$anchor3, fragment_5);
        };
        var alternate_3 = ($$anchor3) => {
          var p_1 = root_10();
          $.append($$anchor3, p_1);
        };
        $.if(node_9, ($$render) => {
          if ($.get(activeDocument)) $$render(consequent_7);
          else $$render(alternate_3, -1);
        });
      }
      $.append($$anchor2, fragment_4);
    };
    Tabs(node_8, {
      label: "Document detail mode",
      get items() {
        return modes;
      },
      get value() {
        return $.get(activeMode);
      },
      onvaluechange: (mode) => setMode(mode),
      listClass: "px-[var(--reddb-spatial-inset-md)]",
      contentClass: "min-w-0 overflow-auto p-[var(--reddb-spatial-inset-md)]",
      children,
      $$slots: { default: true }
    });
  }
  $.reset(div_5);
  $.reset(div);
  $.reset(section);
  $.template_effect(
    ($0) => {
      $.set_attribute(section, "data-document-mode", $.get(activeMode));
      $.set_attribute(section, "aria-label", label());
      $.set_class(section, 1, $0);
    },
    [
      () => $.clsx(`@container/document-viewer min-h-0 w-full overflow-hidden rounded-lg border border-muted bg-transparent text-foreground ${className()}`.trim())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
$.delegate(["click"]);
export {
  DocumentViewer as default,
  documentBody,
  documentFields,
  documentRaw,
  extractDocumentSummary,
  filterDocuments2 as filterDocuments,
  formatDocumentValue,
  presentDocument2 as presentDocument,
  visibleDocumentIndex2 as visibleDocumentIndex
};
