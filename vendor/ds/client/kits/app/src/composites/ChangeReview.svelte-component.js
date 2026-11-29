import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button, StatusIndicator } from "@reddb-io/design-system/base";
import { changeReview } from "../change-review.variants.js";
import { reviewChanges } from "../core/change-review.js";
var root = $.from_html(`<p> </p>`);
var root_1 = $.from_html(`<p role="alert"> </p>`);
var root_2 = $.from_html(`<li><div><span> </span><!> <!></div> <!> <dl><div><dt> </dt> <dd> </dd></div> <div><dt> </dt> <dd> </dd></div></dl> <!></li>`);
var root_3 = $.from_html(`<div><!> <!></div>`);
var root_4 = $.from_html(`<section data-change-review=""><!> <ol></ol> <!> <!> <!></section>`);
function ChangeReview($$anchor, $$props) {
  $.push($$props, true);
  let applying = $.prop($$props, "applying", 3, false), beforeLabel = $.prop($$props, "beforeLabel", 3, "Before"), afterLabel = $.prop($$props, "afterLabel", 3, "After"), applyLabel = $.prop($$props, "applyLabel", 3, "Apply changes"), discardLabel = $.prop($$props, "discardLabel", 3, "Discard all"), discardItemLabel = $.prop($$props, "discardItemLabel", 3, "Discard"), emptyLabel = $.prop($$props, "emptyLabel", 3, "No pending changes"), pendingLabel = $.prop($$props, "pendingLabel", 3, "Pending"), applyingLabel = $.prop($$props, "applyingLabel", 3, "Applying"), appliedLabel = $.prop($$props, "appliedLabel", 3, "Applied"), failedLabel = $.prop($$props, "failedLabel", 3, "Failed"), headingLevel = $.prop($$props, "headingLevel", 3, 2);
  const s = changeReview();
  const review = $.derived(() => reviewChanges($$props.items));
  const busy = $.derived(() => applying() || $.get(review).applying);
  const states = $.derived(() => ({
    pending: pendingLabel(),
    applying: applyingLabel(),
    applied: appliedLabel(),
    failed: failedLabel()
  }));
  var section = root_4();
  var node = $.child(section);
  $.element(node, () => `h${headingLevel()}`, false, ($$element, $$anchor2) => {
    $.attribute_effect($$element, ($0) => ({ class: $0 }), [() => s.title()]);
    var text = $.text();
    $.template_effect(() => $.set_text(text, $$props.title));
    $.append($$anchor2, text);
  });
  var ol = $.sibling(node, 2);
  $.each(ol, 21, () => $.get(review).items, (item) => item.id, ($$anchor2, item) => {
    var li = root_2();
    var div = $.child(li);
    var span = $.child(div);
    var text_1 = $.only_child(span, true);
    var node_1 = $.sibling(span);
    {
      let $0 = $.derived(() => $.get(item).state === "failed" ? "danger" : $.get(item).state === "applied" ? "success" : "neutral");
      StatusIndicator(node_1, {
        get label() {
          return $.get(states)[$.get(item).state ?? "pending"];
        },
        get tone() {
          return $.get($0);
        }
      });
    }
    var node_2 = $.sibling(node_1, 2);
    {
      var consequent = ($$anchor3) => {
        {
          let $0 = $.derived(() => `${discardItemLabel()} ${$.get(item).label}`);
          Button($$anchor3, {
            variant: "ghost",
            size: "sm",
            get disabled() {
              return $.get(busy);
            },
            get "aria-label"() {
              return $.get($0);
            },
            onclick: () => $$props.ondiscardrequest?.([$.get(item).id]),
            children: ($$anchor4, $$slotProps) => {
              $.next();
              var text_2 = $.text();
              $.template_effect(() => $.set_text(text_2, discardItemLabel()));
              $.append($$anchor4, text_2);
            },
            $$slots: { default: true }
          });
        }
      };
      $.if(node_2, ($$render) => {
        if ($$props.ondiscardrequest && $.get(item).state !== "applied") $$render(consequent);
      });
    }
    $.reset(div);
    var node_3 = $.sibling(div, 2);
    {
      var consequent_1 = ($$anchor3) => {
        var p = root();
        var text_3 = $.only_child(p, true);
        $.template_effect(
          ($0) => {
            $.set_class(p, 1, $0);
            $.set_text(text_3, $.get(item).description);
          },
          [() => $.clsx(s.context())]
        );
        $.append($$anchor3, p);
      };
      $.if(node_3, ($$render) => {
        if ($.get(item).description) $$render(consequent_1);
      });
    }
    var dl = $.sibling(node_3, 2);
    var div_1 = $.child(dl);
    var dt = $.child(div_1);
    var text_4 = $.only_child(dt, true);
    var dd = $.sibling(dt, 2);
    var text_5 = $.only_child(dd, true);
    $.reset(div_1);
    var div_2 = $.sibling(div_1, 2);
    var dt_1 = $.child(div_2);
    var text_6 = $.only_child(dt_1, true);
    var dd_1 = $.sibling(dt_1, 2);
    var text_7 = $.only_child(dd_1, true);
    $.reset(div_2);
    $.reset(dl);
    var node_4 = $.sibling(dl, 2);
    {
      var consequent_2 = ($$anchor3) => {
        var p_1 = root_1();
        var text_8 = $.only_child(p_1, true);
        $.template_effect(
          ($0) => {
            $.set_class(p_1, 1, $0);
            $.set_text(text_8, $.get(item).error);
          },
          [() => $.clsx(s.error())]
        );
        $.append($$anchor3, p_1);
      };
      $.if(node_4, ($$render) => {
        if ($.get(item).error) $$render(consequent_2);
      });
    }
    $.reset(li);
    $.template_effect(
      ($0, $1, $2, $3, $4, $5, $6, $7, $8, $9) => {
        $.set_attribute(li, "data-review-change", $.get(item).id);
        $.set_attribute(li, "data-state", $.get(item).state ?? "pending");
        $.set_class(li, 1, $0);
        $.set_class(div, 1, $1);
        $.set_class(span, 1, $2);
        $.set_text(text_1, $.get(item).label);
        $.set_class(dl, 1, $3);
        $.set_class(div_1, 1, $4);
        $.set_class(dt, 1, $5);
        $.set_text(text_4, beforeLabel());
        $.set_class(dd, 1, $6);
        $.set_text(text_5, $.get(item).before);
        $.set_class(div_2, 1, $7);
        $.set_class(dt_1, 1, $8);
        $.set_text(text_6, afterLabel());
        $.set_class(dd_1, 1, $9);
        $.set_text(text_7, $.get(item).after);
      },
      [
        () => $.clsx(s.item()),
        () => $.clsx(s.header()),
        () => $.clsx(s.name()),
        () => $.clsx(s.comparison()),
        () => $.clsx(s.pair()),
        () => $.clsx(s.term()),
        () => $.clsx(s.value()),
        () => $.clsx(s.pair()),
        () => $.clsx(s.term()),
        () => $.clsx(s.value())
      ]
    );
    $.append($$anchor2, li);
  });
  $.reset(ol);
  var node_5 = $.sibling(ol, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var p_2 = root();
      var text_9 = $.only_child(p_2, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_2, 1, $0);
          $.set_text(text_9, emptyLabel());
        },
        [() => $.clsx(s.context())]
      );
      $.append($$anchor2, p_2);
    };
    $.if(node_5, ($$render) => {
      if (!$$props.items.length) $$render(consequent_3);
    });
  }
  var node_6 = $.sibling(node_5, 2);
  {
    var consequent_4 = ($$anchor2) => {
      var p_3 = root();
      var text_10 = $.only_child(p_3, true);
      $.template_effect(
        ($0) => {
          $.set_class(p_3, 1, $0);
          $.set_text(text_10, $$props.blockedReason);
        },
        [() => $.clsx(s.context())]
      );
      $.append($$anchor2, p_3);
    };
    $.if(node_6, ($$render) => {
      if ($$props.blockedReason) $$render(consequent_4);
    });
  }
  var node_7 = $.sibling(node_6, 2);
  {
    var consequent_7 = ($$anchor2) => {
      var div_3 = root_3();
      var node_8 = $.child(div_3);
      {
        var consequent_5 = ($$anchor3) => {
          {
            let $0 = $.derived(() => $.get(busy) || !$.get(review).actionable.length);
            Button($$anchor3, {
              variant: "ghost",
              get disabled() {
                return $.get($0);
              },
              onclick: () => $$props.ondiscardrequest?.([...$.get(review).actionable]),
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_11 = $.text();
                $.template_effect(() => $.set_text(text_11, discardLabel()));
                $.append($$anchor4, text_11);
              },
              $$slots: { default: true }
            });
          }
        };
        $.if(node_8, ($$render) => {
          if ($$props.ondiscardrequest) $$render(consequent_5);
        });
      }
      var node_9 = $.sibling(node_8, 2);
      {
        var consequent_6 = ($$anchor3) => {
          {
            let $0 = $.derived(() => $.get(busy) || !!$$props.blockedReason || !$.get(review).actionable.length);
            Button($$anchor3, {
              get disabled() {
                return $.get($0);
              },
              get loading() {
                return $.get(busy);
              },
              onclick: () => $$props.onapplyrequest?.([...$.get(review).actionable]),
              children: ($$anchor4, $$slotProps) => {
                $.next();
                var text_12 = $.text();
                $.template_effect(() => $.set_text(text_12, applyLabel()));
                $.append($$anchor4, text_12);
              },
              $$slots: { default: true }
            });
          }
        };
        $.if(node_9, ($$render) => {
          if ($$props.onapplyrequest) $$render(consequent_6);
        });
      }
      $.reset(div_3);
      $.template_effect(($0) => $.set_class(div_3, 1, $0), [() => $.clsx(s.actions())]);
      $.append($$anchor2, div_3);
    };
    $.if(node_7, ($$render) => {
      if ($$props.onapplyrequest || $$props.ondiscardrequest) $$render(consequent_7);
    });
  }
  $.reset(section);
  $.template_effect(
    ($0, $1) => {
      $.set_attribute(section, "aria-label", $$props.title);
      $.set_attribute(section, "aria-busy", $.get(busy));
      $.set_class(section, 1, $0);
      $.set_class(ol, 1, $1);
    },
    [
      () => $.clsx(s.root({ class: $$props.class })),
      () => $.clsx(s.list())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  ChangeReview as default
};
