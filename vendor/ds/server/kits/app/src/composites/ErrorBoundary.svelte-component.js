import * as $ from "svelte/internal/server";
import { tick } from "svelte";
import { Button } from "@reddb-io/design-system/base";
import { errorBoundary } from "../error-boundary.variants.js";
function ErrorBoundary($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      title = "This section could not be displayed",
      description = "Try again to recover this section.",
      retryLabel = "Try again",
      resetKey,
      onfailure,
      onretry,
      children,
      fallback,
      class: className
    } = $$props;
    const s = errorBoundary();
    $$renderer2.push(`<!---->`);
    {
      {
        let failed = function($$renderer3, error, reset) {
          const retry = () => {
            onretry?.();
            void tick().then(reset);
          };
          $$renderer3.push(`<section data-error-boundary="" role="alert"${$.attr("aria-label", title)}${$.attr_class($.clsx(s.root({ class: className })))}>`);
          if (fallback) {
            $$renderer3.push("<!--[0-->");
            fallback($$renderer3, { error, retry });
            $$renderer3.push(`<!---->`);
          } else {
            $$renderer3.push(`<!--[-1--><p${$.attr_class($.clsx(s.title()))}>${$.escape(title)}</p> <p${$.attr_class($.clsx(s.description()))}>${$.escape(description)}</p> `);
            Button($$renderer3, {
              onclick: retry,
              children: ($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(retryLabel)}`);
              },
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->`);
          }
          $$renderer3.push(`<!--]--></section>`);
        };
        $$renderer2.boundary({ failed }, ($$renderer3) => {
          $$renderer3.push(`<!--[-->`);
          {
            children?.($$renderer3);
            $$renderer3.push(`<!---->`);
          }
          $$renderer3.push(`<!--]-->`);
        });
      }
    }
    $$renderer2.push(`<!---->`);
  });
}
export {
  ErrorBoundary as default
};
