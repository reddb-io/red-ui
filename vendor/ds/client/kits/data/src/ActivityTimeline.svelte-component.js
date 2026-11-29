import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Button } from "@reddb-io/design-system/base";
import { activityTimelineModel } from "./activity-timeline.js";
import { activityTimeline } from "./activity-timeline.variants.js";
var root = $.from_html(`<span class="font-regular text-ink-muted"> </span>`);
var root_1 = $.from_html(`<span class="text-body tabular-nums"> </span>`);
var root_2 = $.from_html(`<p> </p>`);
var root_3 = $.from_html(`<span></span>`);
var root_4 = $.from_html(`<li> </li>`);
var root_5 = $.from_html(`<li><div><p> <!></p><!></div> <div><p> </p><!></div> <div data-activity-track="" aria-hidden="true"></div> <ul class="sr-only"></ul></li>`);
var root_6 = $.from_html(`<section data-activity-timeline=""><div tabindex="0" role="region"><ol></ol></div> <div><!></div></section>`);
function ActivityTimeline($$anchor, $$props) {
  $.push($$props, true);
  let formatTime = $.prop($$props, "formatTime", 3, String), endLabel = $.prop($$props, "endLabel", 3, "Scroll to end"), className = $.prop($$props, "class", 3, "");
  let viewport;
  const model = $.derived(() => activityTimelineModel($$props.rows, $$props.domain));
  const styles = activityTimeline();
  var section = root_6();
  var div = $.child(section);
  var ol = $.child(div);
  $.each(ol, 21, () => $.get(model).rows, (row) => row.id, ($$anchor2, row) => {
    var li = root_5();
    var div_1 = $.child(li);
    var p = $.child(div_1);
    var text = $.child(p, true);
    var node = $.sibling(text);
    {
      var consequent = ($$anchor3) => {
        var span = root();
        var text_1 = $.only_child(span);
        $.template_effect(() => $.set_text(text_1, ` \xB7 ${$.get(row).context ?? ""}`));
        $.append($$anchor3, span);
      };
      $.if(node, ($$render) => {
        if ($.get(row).context) $$render(consequent);
      });
    }
    $.reset(p);
    var node_1 = $.sibling(p);
    {
      var consequent_1 = ($$anchor3) => {
        var span_1 = root_1();
        var text_2 = $.only_child(span_1, true);
        $.template_effect(() => $.set_text(text_2, $.get(row).value));
        $.append($$anchor3, span_1);
      };
      $.if(node_1, ($$render) => {
        if ($.get(row).value) $$render(consequent_1);
      });
    }
    $.reset(div_1);
    var div_2 = $.sibling(div_1, 2);
    var p_1 = $.child(div_2);
    var text_3 = $.only_child(p_1, true);
    var node_2 = $.sibling(p_1);
    {
      var consequent_2 = ($$anchor3) => {
        var p_2 = root_2();
        var text_4 = $.only_child(p_2, true);
        $.template_effect(
          ($0) => {
            $.set_class(p_2, 1, $0);
            $.set_text(text_4, $.get(row).detail);
          },
          [() => $.clsx(styles.meta())]
        );
        $.append($$anchor3, p_2);
      };
      $.if(node_2, ($$render) => {
        if ($.get(row).detail) $$render(consequent_2);
      });
    }
    $.reset(div_2);
    var div_3 = $.sibling(div_2, 2);
    let styles_1;
    $.each(div_3, 21, () => $.get(row).events, (event) => event.id, ($$anchor3, event) => {
      var span_2 = root_3();
      let styles_2;
      $.template_effect(
        ($0) => {
          $.set_attribute(span_2, "data-activity-event", $.get(event).id);
          $.set_class(span_2, 1, $0);
          styles_2 = $.set_style(span_2, "", styles_2, {
            left: `${$.get(event).left}%`,
            width: $.get(event).start === $.get(event).end ? "1px" : `${$.get(event).width}%`,
            top: `calc(var(--reddb-spatial-gap-md) * ${$.get(event).lane})`,
            height: "var(--reddb-spatial-gap-sm)",
            background: `var(--reddb-color-series-${$.get(event).series ?? 1})`
          });
        },
        [() => $.clsx(styles.event())]
      );
      $.append($$anchor3, span_2);
    });
    $.reset(div_3);
    var ul = $.sibling(div_3, 2);
    $.each(ul, 21, () => $.get(row).events, (event) => event.id, ($$anchor3, event) => {
      var li_1 = root_4();
      var text_5 = $.only_child(li_1);
      $.template_effect(($0, $1) => $.set_text(text_5, `${$.get(event).label ?? ""}: ${$0 ?? ""} \u2013 ${$1 ?? ""}`), [
        () => formatTime()($.get(event).start),
        () => formatTime()($.get(event).end)
      ]);
      $.append($$anchor3, li_1);
    });
    $.reset(ul);
    $.reset(li);
    $.template_effect(
      ($0, $1, $2, $3, $4, $5, $6) => {
        $.set_class(li, 1, $0);
        $.set_class(div_1, 1, $1);
        $.set_class(p, 1, $2);
        $.set_text(text, $.get(row).label);
        $.set_class(div_2, 1, $3);
        $.set_class(p_1, 1, $4);
        $.set_text(text_3, $.get(row).summary ?? "");
        $.set_class(div_3, 1, $5);
        styles_1 = $.set_style(div_3, "", styles_1, { height: $6 });
      },
      [
        () => $.clsx(styles.row()),
        () => $.clsx(styles.header()),
        () => $.clsx(styles.title()),
        () => $.clsx(styles.header()),
        () => $.clsx(styles.meta()),
        () => $.clsx(styles.track()),
        () => `calc(var(--reddb-spatial-gap-md) * ${Math.max(1, ...$.get(row).events.map((event) => event.lane + 1))})`
      ]
    );
    $.append($$anchor2, li);
  });
  $.reset(ol);
  $.reset(div);
  $.bind_this(div, ($$value) => viewport = $$value, () => viewport);
  var div_4 = $.sibling(div, 2);
  var node_3 = $.child(div_4);
  Button(node_3, {
    variant: "ghost",
    size: "sm",
    onclick: () => viewport?.scrollTo({ left: viewport.scrollWidth }),
    children: ($$anchor2, $$slotProps) => {
      $.next();
      var text_6 = $.text();
      $.template_effect(() => $.set_text(text_6, endLabel()));
      $.append($$anchor2, text_6);
    },
    $$slots: { default: true }
  });
  $.reset(div_4);
  $.reset(section);
  $.template_effect(
    ($0, $1, $2, $3) => {
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(div, 1, $1);
      $.set_attribute(div, "aria-label", `${$$props.label} timeline`);
      $.set_class(ol, 1, $2);
      $.set_class(div_4, 1, $3);
    },
    [
      () => $.clsx(styles.root({ class: className() })),
      () => $.clsx(styles.scroll()),
      () => $.clsx(styles.rows()),
      () => $.clsx(styles.action())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  ActivityTimeline as default
};
