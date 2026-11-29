Review[$.FILENAME] = "kits/app/src/composites/Review.svelte";
import * as $ from "svelte/internal/server";
import { Avatar, Card, MediaObject, Rating } from "@reddb-io/design-system/base";
import { review } from "./review.variants.js";
function Review($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const generatedId = $.props_id($$renderer2);
      const {
        author,
        avatarSrc,
        avatarFallback,
        rating: score,
        maxRating = 5,
        datetime,
        time,
        children,
        actions,
        class: className,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const styles = $.derived(review);
      const label = $.derived(() => rest["aria-label"] ?? `Review by ${author}`);
      $$renderer2.push(`<article${$.attributes({
        ...rest,
        "data-review": true,
        "aria-label": label(),
        class: $.clsx(styles().root({ class: className }))
      })}>`);
      $.push_element($$renderer2, "article", 36, 0);
      {
        let header = function($$renderer3) {
          $.validate_snippet_args($$renderer3);
          {
            let media = function($$renderer4) {
              $.validate_snippet_args($$renderer4);
              Avatar($$renderer4, { src: avatarSrc, name: author, fallback: avatarFallback });
            };
            $.prevent_snippet_stringification(media);
            MediaObject($$renderer3, {
              media,
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<div${$.attr_class($.clsx(styles().identity()))}>`);
                $.push_element($$renderer4, "div", 44, 8);
                $$renderer4.push(`<span data-review-author=""${$.attr_class($.clsx(styles().author()))}>`);
                $.push_element($$renderer4, "span", 45, 10);
                $$renderer4.push(`${$.escape(author)}</span>`);
                $.pop_element();
                $$renderer4.push(` `);
                if (datetime !== void 0 && time !== void 0) {
                  $$renderer4.push(`<!--[0--><time${$.attr("datetime", datetime)}${$.attr_class($.clsx(styles().time()))}>`);
                  $.push_element($$renderer4, "time", 47, 12);
                  $$renderer4.push(`${$.escape(time)}</time>`);
                  $.pop_element();
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]--></div>`);
                $.pop_element();
              }),
              $$slots: { media: true, default: true }
            });
          }
        };
        $.prevent_snippet_stringification(header);
        Card($$renderer2, {
          class: styles().card(),
          header,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<div data-review-content=""${$.attr_class($.clsx(styles().content()))}>`);
            $.push_element($$renderer3, "div", 53, 4);
            Rating($$renderer3, {
              id: `${generatedId}-score`,
              legend: `Rating by ${author}`,
              name: `${generatedId}-score`,
              value: score,
              max: maxRating,
              disabled: true
            });
            $$renderer3.push(`<!----> <div data-review-body=""${$.attr_class($.clsx(styles().body()))}>`);
            $.push_element($$renderer3, "div", 62, 6);
            children($$renderer3);
            $$renderer3.push(`<!----></div>`);
            $.pop_element();
            $$renderer3.push(` `);
            if (actions) {
              $$renderer3.push(`<!--[0--><footer data-review-actions=""${$.attr_class($.clsx(styles().actions()))}>`);
              $.push_element($$renderer3, "footer", 64, 8);
              actions($$renderer3);
              $$renderer3.push(`<!----></footer>`);
              $.pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div>`);
            $.pop_element();
          }),
          $$slots: { header: true, default: true }
        });
      }
      $$renderer2.push(`<!----></article>`);
      $.pop_element();
    },
    Review
  );
}
Review.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var Review_default = Review;
export {
  Review_default as default
};
