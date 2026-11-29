import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { Avatar, Card, MediaObject, Rating } from "@reddb-io/design-system/base";
import { review } from "./review.variants.js";
var rest_excludes = /* @__PURE__ */ new Set([
  "$$slots",
  "$$events",
  "$$legacy",
  "author",
  "avatarSrc",
  "avatarFallback",
  "rating",
  "maxRating",
  "datetime",
  "time",
  "children",
  "actions",
  "class"
]);
var root = $.from_html(`<time> </time>`);
var root_1 = $.from_html(`<div><span data-review-author=""> </span> <!></div>`);
var root_2 = $.from_html(`<footer data-review-actions=""><!></footer>`);
var root_3 = $.from_html(`<div data-review-content=""><!> <div data-review-body=""><!></div> <!></div>`);
var root_4 = $.from_html(`<article><!></article>`);
function Review($$anchor, $$props) {
  const generatedId = $.props_id();
  $.push($$props, true);
  const maxRating = $.prop($$props, "maxRating", 3, 5), rest = $.rest_props($$props, rest_excludes);
  const styles = $.derived(review);
  const label = $.derived(() => rest["aria-label"] ?? `Review by ${$$props.author}`);
  var article = root_4();
  $.attribute_effect(
    article,
    ($0) => ({
      ...rest,
      "data-review": true,
      "aria-label": $.get(label),
      class: $0
    }),
    [() => $.get(styles).root({ class: $$props.class })]
  );
  var node = $.child(article);
  {
    const header = ($$anchor2) => {
      {
        const media = ($$anchor3) => {
          Avatar($$anchor3, {
            get src() {
              return $$props.avatarSrc;
            },
            get name() {
              return $$props.author;
            },
            get fallback() {
              return $$props.avatarFallback;
            }
          });
        };
        MediaObject($$anchor2, {
          media,
          children: ($$anchor3, $$slotProps) => {
            var div = root_1();
            var span = $.child(div);
            var text = $.only_child(span, true);
            var node_1 = $.sibling(span, 2);
            {
              var consequent = ($$anchor4) => {
                var time_1 = root();
                var text_1 = $.only_child(time_1, true);
                $.template_effect(
                  ($02) => {
                    $.set_attribute(time_1, "datetime", $$props.datetime);
                    $.set_class(time_1, 1, $02);
                    $.set_text(text_1, $$props.time);
                  },
                  [() => $.clsx($.get(styles).time())]
                );
                $.append($$anchor4, time_1);
              };
              $.if(node_1, ($$render) => {
                if ($$props.datetime !== void 0 && $$props.time !== void 0) $$render(consequent);
              });
            }
            $.reset(div);
            $.template_effect(
              ($02, $1) => {
                $.set_class(div, 1, $02);
                $.set_class(span, 1, $1);
                $.set_text(text, $$props.author);
              },
              [
                () => $.clsx($.get(styles).identity()),
                () => $.clsx($.get(styles).author())
              ]
            );
            $.append($$anchor3, div);
          },
          $$slots: { media: true, default: true }
        });
      }
    };
    let $0 = $.derived(() => $.get(styles).card());
    Card(node, {
      get class() {
        return $.get($0);
      },
      header,
      children: ($$anchor2, $$slotProps) => {
        var div_1 = root_3();
        var node_2 = $.child(div_1);
        {
          let $02 = $.derived(() => `${generatedId}-score`);
          let $1 = $.derived(() => `Rating by ${$$props.author}`);
          let $2 = $.derived(() => `${generatedId}-score`);
          Rating(node_2, {
            get id() {
              return $.get($02);
            },
            get legend() {
              return $.get($1);
            },
            get name() {
              return $.get($2);
            },
            get value() {
              return $$props.rating;
            },
            get max() {
              return maxRating();
            },
            disabled: true
          });
        }
        var div_2 = $.sibling(node_2, 2);
        var node_3 = $.child(div_2);
        $.snippet(node_3, () => $$props.children);
        $.reset(div_2);
        var node_4 = $.sibling(div_2, 2);
        {
          var consequent_1 = ($$anchor3) => {
            var footer = root_2();
            var node_5 = $.child(footer);
            $.snippet(node_5, () => $$props.actions);
            $.reset(footer);
            $.template_effect(($02) => $.set_class(footer, 1, $02), [() => $.clsx($.get(styles).actions())]);
            $.append($$anchor3, footer);
          };
          $.if(node_4, ($$render) => {
            if ($$props.actions) $$render(consequent_1);
          });
        }
        $.reset(div_1);
        $.template_effect(
          ($02, $1) => {
            $.set_class(div_1, 1, $02);
            $.set_class(div_2, 1, $1);
          },
          [
            () => $.clsx($.get(styles).content()),
            () => $.clsx($.get(styles).body())
          ]
        );
        $.append($$anchor2, div_1);
      },
      $$slots: { header: true, default: true }
    });
  }
  $.reset(article);
  $.append($$anchor, article);
  $.pop();
}
export {
  Review as default
};
