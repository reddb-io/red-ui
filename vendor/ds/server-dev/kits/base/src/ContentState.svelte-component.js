ContentState[$.FILENAME] = "kits/base/src/ContentState.svelte";
import * as $ from "svelte/internal/server";
import Skeleton from "./Skeleton.svelte-component.js";
import EmptyState from "./EmptyState.svelte-component.js";
import Alert from "./Alert.svelte-component.js";
import ScrollArea from "./ScrollArea.svelte-component.js";
import { contentStateSemantics, contentStateHeight } from "./core/content-state.js";
import { contentState } from "./content-state.variants.js";
function ContentState($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        state,
        label,
        height,
        shape = "rectangle",
        rows = 5,
        columns = 4,
        animated = true,
        emptyTitle = "No results",
        emptyDescription,
        errorMessage = "Could not load content.",
        announcement,
        children,
        loading,
        empty,
        failure,
        class: className,
        style,
        $$slots,
        $$events,
        ...rest
      } = $$props;
      const semantics = $.derived(() => contentStateSemantics(state, label, emptyTitle, announcement));
      const reserved = $.derived(() => contentStateHeight(height));
      const styles = $.derived(() => contentState({ bounded: reserved() !== void 0 }));
      $.prevent_snippet_stringification(content);
      function content($$renderer3) {
        $.validate_snippet_args($$renderer3);
        if (state === "loading") {
          $$renderer3.push("<!--[0-->");
          if (loading) {
            $$renderer3.push("<!--[0-->");
            loading($$renderer3);
            $$renderer3.push(`<!---->`);
          } else {
            $$renderer3.push("<!--[-1-->");
            Skeleton($$renderer3, {
              shape,
              rows,
              columns,
              animated,
              class: "h-full max-w-none",
              style: reserved() === void 0 ? void 0 : "grid-template-rows:none"
            });
          }
          $$renderer3.push(`<!--]-->`);
        } else if (state === "empty") {
          $$renderer3.push("<!--[1-->");
          if (empty) {
            $$renderer3.push("<!--[0-->");
            empty($$renderer3);
            $$renderer3.push(`<!---->`);
          } else {
            $$renderer3.push("<!--[-1-->");
            EmptyState($$renderer3, {
              title: emptyTitle,
              description: emptyDescription,
              bordered: false
            });
          }
          $$renderer3.push(`<!--]-->`);
        } else if (state === "error") {
          $$renderer3.push("<!--[2-->");
          if (failure) {
            $$renderer3.push("<!--[0-->");
            failure($$renderer3, errorMessage);
            $$renderer3.push(`<!---->`);
          } else {
            $$renderer3.push("<!--[-1-->");
            Alert($$renderer3, {
              tone: "danger",
              children: $.prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${$.escape(errorMessage)}`);
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push("<!--[-1-->");
          children($$renderer3);
          $$renderer3.push(`<!---->`);
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer2.push(`<div${$.attributes({
        ...rest,
        "data-content-state": state,
        class: $.clsx(styles().root({ class: className })),
        style: reserved() === void 0 ? style : `${style ?? ""};height:${reserved()}`
      })}>`);
      $.push_element($$renderer2, "div", 44, 0);
      $$renderer2.push(`<p role="status" aria-live="polite" aria-atomic="true"${$.attr_class($.clsx(styles().announcement()))}>`);
      $.push_element($$renderer2, "p", 45, 2);
      $$renderer2.push(`${$.escape(semantics().message)}</p>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (reserved() !== void 0) {
        $$renderer2.push("<!--[0-->");
        ScrollArea($$renderer2, {
          label,
          variant: "plain",
          orientation: "both",
          "aria-busy": semantics().busy,
          class: styles().region(),
          "data-content-state-region": true,
          children: $.prevent_snippet_stringification(($$renderer3) => {
            content($$renderer3);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push(`<!--[-1--><div role="region"${$.attr("aria-label", label)}${$.attr("aria-busy", semantics().busy)}${$.attr_class($.clsx(styles().region()))} data-content-state-region="">`);
        $.push_element($$renderer2, "div", 51, 4);
        content($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
    },
    ContentState
  );
}
ContentState.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var ContentState_default = ContentState;
export {
  ContentState_default as default
};
