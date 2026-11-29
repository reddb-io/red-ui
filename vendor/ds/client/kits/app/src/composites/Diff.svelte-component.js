import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import SplitView from "../primitives/SplitView.svelte-component.js";
import { diff } from "./diff.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "label",
  "rows",
  "mode",
  "beforeLabel",
  "afterLabel",
  "separatorLabel",
  "class"
]);
var root = $.from_html(`<div data-diff-line="" data-change-kind="empty" aria-hidden="true"><span data-diff-marker=""></span><code></code></div>`);
var root_1 = $.from_html(`<div data-diff-line="" data-change-kind="context" role="listitem"><span data-diff-marker="" aria-hidden="true"></span><code> </code></div>`);
var root_2 = $.from_html(`<div data-diff-line="" data-change-kind="removal" role="listitem"><span data-diff-marker="" aria-hidden="true">\u2212</span><code> </code></div>`);
var root_3 = $.from_html(`<section data-diff-pane="before"><div data-diff-pane-heading="" aria-hidden="true"> </div> <div role="list" tabindex="0"></div></section>`);
var root_4 = $.from_html(`<div data-diff-line="" data-change-kind="addition" role="listitem"><span data-diff-marker="" aria-hidden="true">+</span><code> </code></div>`);
var root_5 = $.from_html(`<section data-diff-pane="after"><div data-diff-pane-heading="" aria-hidden="true"> </div> <div role="list" tabindex="0"></div></section>`);
var root_6 = $.from_html(`<!> <!>`, 1);
var root_7 = $.from_html(`<div role="list" tabindex="0"></div>`);
var root_8 = $.from_html(`<div><!></div>`);
function Diff($$anchor, $$props) {
  $.push($$props, true);
  const beforePane = ($$anchor2) => {
    var section = root_3();
    var div = $.child(section);
    var text = $.only_child(div, true);
    var div_1 = $.sibling(div, 2);
    $.each(div_1, 21, () => $$props.rows, $.index, ($$anchor3, row) => {
      var fragment = $.comment();
      var node = $.first_child(fragment);
      {
        var consequent = ($$anchor4) => {
          var div_2 = root();
          var span = $.child(div_2);
          $.next();
          $.reset(div_2);
          $.template_effect(
            ($0, $1) => {
              $.set_class(div_2, 1, $0);
              $.set_class(span, 1, $1);
            },
            [
              () => $.clsx($.get(styles).line({ change: "empty" })),
              () => $.clsx($.get(styles).marker())
            ]
          );
          $.append($$anchor4, div_2);
        };
        var consequent_1 = ($$anchor4) => {
          var div_3 = root_1();
          var span_1 = $.child(div_3);
          var code = $.sibling(span_1);
          var text_1 = $.only_child(code, true);
          $.reset(div_3);
          $.template_effect(
            ($0, $1) => {
              $.set_class(div_3, 1, $0);
              $.set_class(span_1, 1, $1);
              $.set_text(text_1, $.get(row).before);
            },
            [
              () => $.clsx($.get(styles).line({ change: "context" })),
              () => $.clsx($.get(styles).marker())
            ]
          );
          $.append($$anchor4, div_3);
        };
        var alternate = ($$anchor4) => {
          var div_4 = root_2();
          var span_2 = $.child(div_4);
          var code_1 = $.sibling(span_2);
          var text_2 = $.only_child(code_1, true);
          $.reset(div_4);
          $.template_effect(
            ($0, $1) => {
              $.set_attribute(div_4, "aria-label", `Removed: ${$.get(row).before}`);
              $.set_class(div_4, 1, $0);
              $.set_class(span_2, 1, $1);
              $.set_text(text_2, $.get(row).before);
            },
            [
              () => $.clsx($.get(styles).line({ change: "removal" })),
              () => $.clsx($.get(styles).marker())
            ]
          );
          $.append($$anchor4, div_4);
        };
        $.if(node, ($$render) => {
          if ($.get(row).before === void 0) $$render(consequent);
          else if ($.get(row).before === $.get(row).after) $$render(consequent_1, 1);
          else $$render(alternate, -1);
        });
      }
      $.append($$anchor3, fragment);
    });
    $.reset(div_1);
    $.reset(section);
    $.template_effect(
      ($0, $1, $2) => {
        $.set_attribute(section, "aria-label", beforeLabel());
        $.set_class(section, 1, $0);
        $.set_class(div, 1, $1);
        $.set_text(text, beforeLabel());
        $.set_attribute(div_1, "aria-label", beforeLabel());
        $.set_class(div_1, 1, $2);
      },
      [
        () => $.clsx($.get(styles).pane()),
        () => $.clsx($.get(styles).heading()),
        () => $.clsx($.get(styles).lines())
      ]
    );
    $.append($$anchor2, section);
  };
  const afterPane = ($$anchor2) => {
    var section_1 = root_5();
    var div_5 = $.child(section_1);
    var text_3 = $.only_child(div_5, true);
    var div_6 = $.sibling(div_5, 2);
    $.each(div_6, 21, () => $$props.rows, $.index, ($$anchor3, row) => {
      var fragment_1 = $.comment();
      var node_1 = $.first_child(fragment_1);
      {
        var consequent_2 = ($$anchor4) => {
          var div_7 = root();
          var span_3 = $.child(div_7);
          $.next();
          $.reset(div_7);
          $.template_effect(
            ($0, $1) => {
              $.set_class(div_7, 1, $0);
              $.set_class(span_3, 1, $1);
            },
            [
              () => $.clsx($.get(styles).line({ change: "empty" })),
              () => $.clsx($.get(styles).marker())
            ]
          );
          $.append($$anchor4, div_7);
        };
        var consequent_3 = ($$anchor4) => {
          var div_8 = root_1();
          var span_4 = $.child(div_8);
          var code_2 = $.sibling(span_4);
          var text_4 = $.only_child(code_2, true);
          $.reset(div_8);
          $.template_effect(
            ($0, $1) => {
              $.set_class(div_8, 1, $0);
              $.set_class(span_4, 1, $1);
              $.set_text(text_4, $.get(row).after);
            },
            [
              () => $.clsx($.get(styles).line({ change: "context" })),
              () => $.clsx($.get(styles).marker())
            ]
          );
          $.append($$anchor4, div_8);
        };
        var alternate_1 = ($$anchor4) => {
          var div_9 = root_4();
          var span_5 = $.child(div_9);
          var code_3 = $.sibling(span_5);
          var text_5 = $.only_child(code_3, true);
          $.reset(div_9);
          $.template_effect(
            ($0, $1) => {
              $.set_attribute(div_9, "aria-label", `Added: ${$.get(row).after}`);
              $.set_class(div_9, 1, $0);
              $.set_class(span_5, 1, $1);
              $.set_text(text_5, $.get(row).after);
            },
            [
              () => $.clsx($.get(styles).line({ change: "addition" })),
              () => $.clsx($.get(styles).marker())
            ]
          );
          $.append($$anchor4, div_9);
        };
        $.if(node_1, ($$render) => {
          if ($.get(row).after === void 0) $$render(consequent_2);
          else if ($.get(row).before === $.get(row).after) $$render(consequent_3, 1);
          else $$render(alternate_1, -1);
        });
      }
      $.append($$anchor3, fragment_1);
    });
    $.reset(div_6);
    $.reset(section_1);
    $.template_effect(
      ($0, $1, $2) => {
        $.set_attribute(section_1, "aria-label", afterLabel());
        $.set_class(section_1, 1, $0);
        $.set_class(div_5, 1, $1);
        $.set_text(text_3, afterLabel());
        $.set_attribute(div_6, "aria-label", afterLabel());
        $.set_class(div_6, 1, $2);
      },
      [
        () => $.clsx($.get(styles).pane()),
        () => $.clsx($.get(styles).heading()),
        () => $.clsx($.get(styles).lines())
      ]
    );
    $.append($$anchor2, section_1);
  };
  let label = $.prop($$props, "label", 3, "Changes"), mode = $.prop($$props, "mode", 3, "inline"), beforeLabel = $.prop($$props, "beforeLabel", 3, "Before"), afterLabel = $.prop($$props, "afterLabel", 3, "After"), separatorLabel = $.prop($$props, "separatorLabel", 3, "Resize before and after panes"), rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(diff);
  var div_10 = root_8();
  $.attribute_effect(
    div_10,
    ($0) => ({
      ...rest,
      "data-diff": true,
      "data-mode": mode(),
      role: "region",
      "aria-label": label(),
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var node_2 = $.child(div_10);
  {
    var consequent_4 = ($$anchor2) => {
      {
        let $0 = $.derived(() => $.get(styles).split());
        SplitView($$anchor2, {
          get start() {
            return beforePane;
          },
          get end() {
            return afterPane;
          },
          get label() {
            return separatorLabel();
          },
          get class() {
            return $.get($0);
          }
        });
      }
    };
    var alternate_3 = ($$anchor2) => {
      var div_11 = root_7();
      $.each(div_11, 21, () => $$props.rows, $.index, ($$anchor3, row) => {
        var fragment_3 = $.comment();
        var node_3 = $.first_child(fragment_3);
        {
          var consequent_5 = ($$anchor4) => {
            var div_12 = root_1();
            var span_6 = $.child(div_12);
            var code_4 = $.sibling(span_6);
            var text_6 = $.only_child(code_4, true);
            $.reset(div_12);
            $.template_effect(
              ($0, $1) => {
                $.set_class(div_12, 1, $0);
                $.set_class(span_6, 1, $1);
                $.set_text(text_6, $.get(row).before);
              },
              [
                () => $.clsx($.get(styles).line({ change: "context" })),
                () => $.clsx($.get(styles).marker())
              ]
            );
            $.append($$anchor4, div_12);
          };
          var alternate_2 = ($$anchor4) => {
            var fragment_4 = root_6();
            var node_4 = $.first_child(fragment_4);
            {
              var consequent_6 = ($$anchor5) => {
                var div_13 = root_2();
                var span_7 = $.child(div_13);
                var code_5 = $.sibling(span_7);
                var text_7 = $.only_child(code_5, true);
                $.reset(div_13);
                $.template_effect(
                  ($0, $1) => {
                    $.set_attribute(div_13, "aria-label", `Removed: ${$.get(row).before}`);
                    $.set_class(div_13, 1, $0);
                    $.set_class(span_7, 1, $1);
                    $.set_text(text_7, $.get(row).before);
                  },
                  [
                    () => $.clsx($.get(styles).line({ change: "removal" })),
                    () => $.clsx($.get(styles).marker())
                  ]
                );
                $.append($$anchor5, div_13);
              };
              $.if(node_4, ($$render) => {
                if ($.get(row).before !== void 0) $$render(consequent_6);
              });
            }
            var node_5 = $.sibling(node_4, 2);
            {
              var consequent_7 = ($$anchor5) => {
                var div_14 = root_4();
                var span_8 = $.child(div_14);
                var code_6 = $.sibling(span_8);
                var text_8 = $.only_child(code_6, true);
                $.reset(div_14);
                $.template_effect(
                  ($0, $1) => {
                    $.set_attribute(div_14, "aria-label", `Added: ${$.get(row).after}`);
                    $.set_class(div_14, 1, $0);
                    $.set_class(span_8, 1, $1);
                    $.set_text(text_8, $.get(row).after);
                  },
                  [
                    () => $.clsx($.get(styles).line({ change: "addition" })),
                    () => $.clsx($.get(styles).marker())
                  ]
                );
                $.append($$anchor5, div_14);
              };
              $.if(node_5, ($$render) => {
                if ($.get(row).after !== void 0) $$render(consequent_7);
              });
            }
            $.append($$anchor4, fragment_4);
          };
          $.if(node_3, ($$render) => {
            if ($.get(row).before !== void 0 && $.get(row).before === $.get(row).after) $$render(consequent_5);
            else $$render(alternate_2, -1);
          });
        }
        $.append($$anchor3, fragment_3);
      });
      $.reset(div_11);
      $.template_effect(
        ($0) => {
          $.set_attribute(div_11, "aria-label", label());
          $.set_class(div_11, 1, $0);
        },
        [() => $.clsx($.get(styles).lines())]
      );
      $.append($$anchor2, div_11);
    };
    $.if(node_2, ($$render) => {
      if (mode() === "side-by-side") $$render(consequent_4);
      else $$render(alternate_3, -1);
    });
  }
  $.reset(div_10);
  $.append($$anchor, div_10);
  $.pop();
}
export {
  Diff as default
};
