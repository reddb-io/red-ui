import * as $ from "svelte/internal/server";
import { Heading, StateIllustration } from "@reddb-io/design-system/base";
import { operationComplete, operationFailed } from "@reddb-io/design-system/base/illustrations";
import { outcomeScreen } from "../outcome-screen.variants.js";
function OutcomeScreen($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    $$renderer2.push(`<section data-outcome-screen=""${$.attr("data-outcome", outcome)}${$.attr("aria-label", title)}${$.attr_class($.clsx(styles().root({ class: className })))}><div${$.attr_class($.clsx(styles().content()))}>`);
    if (identity) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles().identity()))}>`);
      identity($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    StateIllustration($$renderer2, { art: art(), size: "lg" });
    $$renderer2.push(`<!----> `);
    Heading($$renderer2, {
      level: headingLevel,
      role: "title",
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->${$.escape(title)}`);
      },
      $$slots: { default: true }
    });
    $$renderer2.push(`<!----> `);
    if (description) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles().description()))}>${$.escape(description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (actions) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles().actions()))}>`);
      actions($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (note) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(styles().note()))}>${$.escape(note)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></section>`);
  });
}
export {
  OutcomeScreen as default
};
