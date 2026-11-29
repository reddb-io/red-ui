import * as $ from "svelte/internal/server";
import { untrack } from "svelte";
import { Container, SkipLink, Stack } from "@reddb-io/design-system/base";
import { applicationShell } from "./application-shell.variants.js";
import { claimMainLandmark, mainLandmarkOwned } from "./main-landmark.js";
function ApplicationShell($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      mainId = "main-content",
      header,
      children,
      footer,
      fullWidth = false,
      embedded,
      class: className,
      $$slots,
      $$events,
      ...rest
    } = $$props;
    const nested = mainLandmarkOwned();
    const rendersMain = $.derived(() => !(embedded ?? nested));
    if (!(untrack(() => embedded) ?? nested)) claimMainLandmark();
    const slots = $.derived(() => applicationShell({ fullWidth }));
    const containerSize = $.derived(() => fullWidth ? "full" : "wide");
    const containerClass = $.derived(() => fullWidth ? "px-0" : void 0);
    function region($$renderer3) {
      Container($$renderer3, {
        size: containerSize(),
        class: slots().mainContainer({ class: fullWidth ? "h-full min-h-0 px-0 py-0" : void 0 }),
        children: ($$renderer4) => {
          Stack($$renderer4, {
            class: fullWidth ? "h-full min-h-0" : void 0,
            children: ($$renderer5) => {
              children?.($$renderer5);
              $$renderer5.push(`<!---->`);
            },
            $$slots: { default: true }
          });
        },
        $$slots: { default: true }
      });
    }
    $$renderer2.push(`<div${$.attributes({
      ...rest,
      "data-application-shell": true,
      class: $.clsx(slots().root({ class: className }))
    })}>`);
    SkipLink($$renderer2, { href: `#${mainId}` });
    $$renderer2.push(`<!----> `);
    if (header) {
      $$renderer2.push(`<!--[0--><header${$.attr_class($.clsx(slots().header()))} data-application-shell-region="header">`);
      Container($$renderer2, {
        size: containerSize(),
        class: slots().headerContainer({ class: containerClass() }),
        children: ($$renderer3) => {
          header($$renderer3);
          $$renderer3.push(`<!---->`);
        },
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></header>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->  `);
    if (!rendersMain()) {
      $$renderer2.push(`<!--[0--><div${$.attr("id", mainId)} tabindex="-1"${$.attr_class($.clsx(slots().main()))} data-application-shell-region="main">`);
      region($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><main${$.attr("id", mainId)} tabindex="-1"${$.attr_class($.clsx(slots().main()))} data-application-shell-region="main">`);
      region($$renderer2);
      $$renderer2.push(`<!----></main>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (footer) {
      $$renderer2.push(`<!--[0--><footer${$.attr_class($.clsx(slots().footer()))} data-application-shell-region="footer">`);
      Container($$renderer2, {
        size: containerSize(),
        class: slots().footerContainer({ class: containerClass() }),
        children: ($$renderer3) => {
          footer($$renderer3);
          $$renderer3.push(`<!---->`);
        },
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></footer>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  ApplicationShell as default
};
