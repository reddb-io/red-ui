import * as $ from "svelte/internal/server";
import { Avatar, Card, MediaObject, Rating } from "@reddb-io/design-system/base";
import { review } from "./review.variants.js";
function Review($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    {
      let header = function($$renderer3) {
        {
          let media = function($$renderer4) {
            Avatar($$renderer4, { src: avatarSrc, name: author, fallback: avatarFallback });
          };
          MediaObject($$renderer3, {
            media,
            children: ($$renderer4) => {
              $$renderer4.push(`<div${$.attr_class($.clsx(styles().identity()))}><span data-review-author=""${$.attr_class($.clsx(styles().author()))}>${$.escape(author)}</span> `);
              if (datetime !== void 0 && time !== void 0) {
                $$renderer4.push(`<!--[0--><time${$.attr("datetime", datetime)}${$.attr_class($.clsx(styles().time()))}>${$.escape(time)}</time>`);
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></div>`);
            },
            $$slots: { media: true, default: true }
          });
        }
      };
      Card($$renderer2, {
        class: styles().card(),
        header,
        children: ($$renderer3) => {
          $$renderer3.push(`<div data-review-content=""${$.attr_class($.clsx(styles().content()))}>`);
          Rating($$renderer3, {
            id: `${generatedId}-score`,
            legend: `Rating by ${author}`,
            name: `${generatedId}-score`,
            value: score,
            max: maxRating,
            disabled: true
          });
          $$renderer3.push(`<!----> <div data-review-body=""${$.attr_class($.clsx(styles().body()))}>`);
          children($$renderer3);
          $$renderer3.push(`<!----></div> `);
          if (actions) {
            $$renderer3.push(`<!--[0--><footer data-review-actions=""${$.attr_class($.clsx(styles().actions()))}>`);
            actions($$renderer3);
            $$renderer3.push(`<!----></footer>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
        },
        $$slots: { header: true, default: true }
      });
    }
    $$renderer2.push(`<!----></article>`);
  });
}
export {
  Review as default
};
