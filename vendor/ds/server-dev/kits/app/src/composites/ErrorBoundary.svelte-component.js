ErrorBoundary[$.FILENAME] = "kits/app/src/composites/ErrorBoundary.svelte";
import * as $ from "svelte/internal/server";
import { tick } from "svelte";
import { Button } from "@reddb-io/design-system/base";
import { errorBoundary } from "../error-boundary.variants.js";
function ErrorBoundary($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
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
            $.validate_snippet_args($$renderer3);
            const retry = () => {
              onretry?.();
              void tick().then(reset);
            };
            $$renderer3.push(`<section data-error-boundary="" role="alert"${$.attr("aria-label", title)}${$.attr_class($.clsx(s.root({ class: className })))}>`);
            $.push_element($$renderer3, "section", 36, 6);
            if (fallback) {
              $$renderer3.push("<!--[0-->");
              fallback($$renderer3, { error, retry });
              $$renderer3.push(`<!---->`);
            } else {
              $$renderer3.push(`<!--[-1--><p${$.attr_class($.clsx(s.title()))}>`);
              $.push_element($$renderer3, "p", 43, 10);
              $$renderer3.push(`${$.escape(title)}</p>`);
              $.pop_element();
              $$renderer3.push(` <p${$.attr_class($.clsx(s.description()))}>`);
              $.push_element($$renderer3, "p", 44, 10);
              $$renderer3.push(`${$.escape(description)}</p>`);
              $.pop_element();
              $$renderer3.push(` `);
              Button($$renderer3, {
                onclick: retry,
                children: $.prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->${$.escape(retryLabel)}`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!---->`);
            }
            $$renderer3.push(`<!--]--></section>`);
            $.pop_element();
          };
          $.prevent_snippet_stringification(failed);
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
    },
    ErrorBoundary
  );
}
ErrorBoundary.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ErrorBoundary_default = ErrorBoundary;
export {
  ErrorBoundary_default as default
};
