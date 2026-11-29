OutcomeScreen[$.FILENAME] = "kits/app/src/composites/OutcomeScreen.svelte";
import * as $ from "svelte/internal/server";
import { Heading, StateIllustration } from "@reddb-io/design-system/base";
import { operationComplete, operationFailed } from "@reddb-io/design-system/base/illustrations";
import { outcomeScreen } from "../outcome-screen.variants.js";
function OutcomeScreen($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        outcome,
        title,
        description,
        note,
        fullPage = true,
        headingLevel = 1,
        illustration,
        identity,
        actions,
        class: className
      } = $$props;
      const styles = $.derived(() => outcomeScreen({ fullPage }));
      const art = $.derived(() => illustration ?? (outcome === "success" ? operationComplete : operationFailed));
      $$renderer2.push(`<section data-outcome-screen=""${$.attr("data-outcome", outcome)}${$.attr("aria-label", title)}${$.attr_class($.clsx(styles().root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 19, 0);
      $$renderer2.push(`<div${$.attr_class($.clsx(styles().content()))}>`);
      $.push_element($$renderer2, "div", 20, 2);
      if (identity) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles().identity()))}>`);
        $.push_element($$renderer2, "div", 21, 18);
        identity($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      StateIllustration($$renderer2, { art: art(), size: "lg" });
      $$renderer2.push(`<!----> `);
      Heading($$renderer2, {
        level: headingLevel,
        role: "title",
        children: $.prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(title)}`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles().description()))}>`);
        $.push_element($$renderer2, "p", 24, 21);
        $$renderer2.push(`${$.escape(description)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (actions) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles().actions()))}>`);
        $.push_element($$renderer2, "div", 25, 17);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (note) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles().note()))}>`);
        $.push_element($$renderer2, "p", 26, 14);
        $$renderer2.push(`${$.escape(note)}</p>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(`</section>`);
      $.pop_element();
    },
    OutcomeScreen
  );
}
OutcomeScreen.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var OutcomeScreen_default = OutcomeScreen;
export {
  OutcomeScreen_default as default
};
