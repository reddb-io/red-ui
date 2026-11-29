import * as $ from "svelte/internal/server";
import { onMount } from "svelte";
import { Button, quietControl, useReducedMotion } from "@reddb-io/design-system/base";
import { terminalSession } from "./terminal-session.variants.js";
function TerminalSession($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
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
    )}${$.attr("aria-label", label)}${$.attr_class($.clsx(styles.root({ class: className })))}><header${$.attr_class($.clsx(styles.header()))}><p${$.attr_class($.clsx(styles.title()))}>${$.escape(label)}</p>`);
    if (actions) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(styles.actions()))}>`);
      actions($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></header> <div${$.attr_class($.clsx(styles.body()))}${$.attr_style("", {
      height: `calc(var(--reddb-spatial-control-height-md) * ${Math.max(3, Math.min(40, Number.isFinite(rows) ? rows : 10))})`
    })}><div${$.attr("inert", phase !== "ready", true)}${$.attr("aria-hidden", phase !== "ready")}${$.attr_class($.clsx(styles.engine()))}><div data-terminal-engine=""${$.attr_class($.clsx(styles.mount()))}></div></div> `);
    if (phase !== "ready") {
      $$renderer2.push(`<!--[0--><pre data-terminal-fallback="" tabindex="0" role="region"${$.attr("aria-label", transcriptLabel)}${$.attr_class($.clsx(styles.fallback()))}>${$.escape(transcript)}</pre>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div${$.attr_class($.clsx(styles.footer()))}><span role="status">${$.escape(phase === "error" ? errorLabel : phase === "ready" ? readyLabel : loadingLabel)}</span> `);
    if (phase === "error") {
      $$renderer2.push("<!--[0-->");
      Button($$renderer2, {
        size: "sm",
        variant: "secondary",
        onclick: (event) => {
          focusAfterRetry = event.currentTarget === document.activeElement;
          attempt += 1;
        },
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->${$.escape(retryLabel)}`);
        },
        $$slots: { default: true }
      });
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (phase === "ready" && transcript) {
      $$renderer2.push(`<!--[0--><details><summary${$.attr_class($.clsx(quietControl({
        focus: "inset",
        class: "cursor-pointer p-[var(--reddb-spatial-inset-md)] text-caption"
      })))}>${$.escape(transcriptLabel)}</summary> <pre${$.attr_class($.clsx(styles.transcript()))}>${$.escape(transcript)}</pre></details>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section>`);
  });
}
export {
  TerminalSession as default
};
