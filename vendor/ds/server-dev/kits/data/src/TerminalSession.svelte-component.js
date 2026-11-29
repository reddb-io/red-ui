TerminalSession[$.FILENAME] = "kits/data/src/TerminalSession.svelte";
import * as $ from "svelte/internal/server";
import { onMount } from "svelte";
import { Button, quietControl, useReducedMotion } from "@reddb-io/design-system/base";
import { terminalSession } from "./terminal-session.variants.js";
function TerminalSession($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let {
        label,
        engine,
        transcript = "",
        rows = 10,
        loading = "lazy",
        readOnly = false,
        onsessionchange,
        oninteraction,
        actions,
        loadingLabel = "Loading terminal\u2026",
        readyLabel = "Terminal ready",
        errorLabel = "The terminal could not be loaded. Your transcript is still available.",
        retryLabel = "Retry terminal",
        transcriptLabel = "Session transcript",
        class: className
      } = $$props;
      const styles = terminalSession();
      const engineFactory = $.derived(() => engine);
      const reducedMotion = useReducedMotion();
      let root;
      let host;
      let requested = false;
      let attempt = 0;
      let focusAfterRetry = false;
      let phase = "idle";
      let runtime = void 0;
      onMount(() => {
        if (loading === "eager" || typeof IntersectionObserver === "undefined") {
          requested = true;
          return;
        }
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              requested = true;
              observer.disconnect();
            }
          },
          { rootMargin: "200px" }
        );
        observer.observe(root);
        return () => observer.disconnect();
      });
      $$renderer2.push(`<section data-terminal-session=""${$.attr(
        "data-phase",
        // Retry is an explicit user action; respect any focus move made while loading.
        // Axes can be redeclared on any ancestor island, including body and html.
        phase
      )}${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: className })))}>`);
      $.push_element($$renderer2, "section", 124, 0);
      $$renderer2.push(`<header${$.attr_class($.clsx(styles.header()))}>`);
      $.push_element($$renderer2, "header", 125, 2);
      $$renderer2.push(`<p${$.attr_class($.clsx(styles.title()))}>`);
      $.push_element($$renderer2, "p", 125, 34);
      $$renderer2.push(`${$.escape(label)}</p>`);
      $.pop_element();
      if (actions) {
        $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles.actions()))}>`);
        $.push_element($$renderer2, "div", 125, 84);
        actions($$renderer2);
        $$renderer2.push(`<!----></div>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></header>`);
      $.pop_element();
      $$renderer2.push(` <div${$.attr_class($.clsx(styles.body()))}${$.attr_style("", {
        height: `calc(var(--reddb-spatial-control-height-md) * ${Math.max(3, Math.min(40, Number.isFinite(rows) ? rows : 10))})`
      })}>`);
      $.push_element($$renderer2, "div", 126, 2);
      $$renderer2.push(`<div${$.attr("inert", phase !== "ready", true)}${$.attr("aria-hidden", phase !== "ready")}${$.attr_class($.clsx(styles.engine()))}>`);
      $.push_element($$renderer2, "div", 127, 4);
      $$renderer2.push(`<div data-terminal-engine=""${$.attr_class($.clsx(styles.mount()))}>`);
      $.push_element($$renderer2, "div", 128, 6);
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(`</div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (phase !== "ready") {
        $$renderer2.push(`<!--[0--><pre data-terminal-fallback="" tabindex="0" role="region"${$.attr("aria-label", transcriptLabel)}${$.attr_class($.clsx(styles.fallback()))}>`);
        $.push_element($$renderer2, "pre", 132, 6);
        $$renderer2.push(`${$.escape(transcript)}</pre>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` <div${$.attr_class($.clsx(styles.footer()))}>`);
      $.push_element($$renderer2, "div", 135, 2);
      $$renderer2.push(`<span role="status">`);
      $.push_element($$renderer2, "span", 136, 4);
      $$renderer2.push(`${$.escape(phase === "error" ? errorLabel : phase === "ready" ? readyLabel : loadingLabel)}</span>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (phase === "error") {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          size: "sm",
          variant: "secondary",
          onclick: (event) => {
            focusAfterRetry = event.currentTarget === document.activeElement;
            attempt += 1;
          },
          children: $.prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(retryLabel)}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      $.pop_element();
      $$renderer2.push(` `);
      if (phase === "ready" && transcript) {
        $$renderer2.push(`<!--[0--><details>`);
        $.push_element($$renderer2, "details", 142, 4);
        $$renderer2.push(`<summary${$.attr_class($.clsx(quietControl({
          focus: "inset",
          class: "cursor-pointer p-[var(--reddb-spatial-inset-md)] text-caption"
        })))}>`);
        $.push_element($$renderer2, "summary", 142, 13);
        $$renderer2.push(`${$.escape(transcriptLabel)}</summary>`);
        $.pop_element();
        $$renderer2.push(` <pre${$.attr_class($.clsx(styles.transcript()))}>`);
        $.push_element($$renderer2, "pre", 143, 6);
        $$renderer2.push(`${$.escape(transcript)}</pre>`);
        $.pop_element();
        $$renderer2.push(`</details>`);
        $.pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></section>`);
      $.pop_element();
    },
    TerminalSession
  );
}
TerminalSession.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
var TerminalSession_default = TerminalSession;
export {
  TerminalSession_default as default
};
