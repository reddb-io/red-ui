import "svelte/internal/disclose-version";
import * as $ from "svelte/internal/client";
import { onMount, tick, untrack } from "svelte";
import { Button, quietControl, useReducedMotion } from "@reddb-io/design-system/base";
import { terminalAppearance } from "./terminal-session.js";
import { terminalSession } from "./terminal-session.variants.js";
var root_1 = $.from_html(`<div><!></div>`);
var root_2 = $.from_html(`<pre data-terminal-fallback="" tabindex="0" role="region"> </pre>`);
var root_3 = $.from_html(`<details><summary> </summary> <pre> </pre></details>`);
var root_4 = $.from_html(`<section data-terminal-session=""><header><p> </p><!></header> <div><div><div data-terminal-engine=""></div></div> <!></div> <div><span role="status"> </span> <!></div> <!></section>`);
function TerminalSession($$anchor, $$props) {
  $.push($$props, true);
  let transcript = $.prop($$props, "transcript", 3, ""), rows = $.prop($$props, "rows", 3, 10), loading = $.prop($$props, "loading", 3, "lazy"), readOnly = $.prop($$props, "readOnly", 3, false), loadingLabel = $.prop($$props, "loadingLabel", 3, "Loading terminal\u2026"), readyLabel = $.prop($$props, "readyLabel", 3, "Terminal ready"), errorLabel = $.prop($$props, "errorLabel", 3, "The terminal could not be loaded. Your transcript is still available."), retryLabel = $.prop($$props, "retryLabel", 3, "Retry terminal"), transcriptLabel = $.prop($$props, "transcriptLabel", 3, "Session transcript");
  const styles = terminalSession();
  const engineFactory = $.derived(() => $$props.engine);
  const reducedMotion = useReducedMotion();
  let root;
  let host;
  let requested = $.state(false);
  let attempt = $.state(0);
  let focusAfterRetry = false;
  let phase = $.state("idle");
  let runtime = $.state(void 0);
  onMount(() => {
    if (loading() === "eager" || typeof IntersectionObserver === "undefined") {
      $.set(requested, true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          $.set(requested, true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(root);
    return () => observer.disconnect();
  });
  $.user_effect(() => {
    if (!$.get(requested)) return;
    const factory = $.get(engineFactory);
    $.get(attempt);
    const controller = new AbortController();
    let instance;
    let announced = false;
    let disposed = false;
    const dispose = () => {
      if (instance && !disposed) {
        disposed = true;
        instance.dispose();
      }
    };
    const notify = untrack(() => $$props.onsessionchange);
    untrack(() => {
      $.set(phase, "loading");
    });
    untrack(() => {
      void (async () => {
        try {
          const options = untrack(() => ({
            label: $$props.label,
            readOnly: readOnly(),
            appearance: terminalAppearance(host, reducedMotion.current)
          }));
          instance = await factory(host, {
            ...options,
            signal: controller.signal,
            input: (data) => {
              if (!controller.signal.aborted && !readOnly()) $$props.oninteraction?.({ type: "data", data });
            },
            resize: (columns, rows2) => {
              if (!controller.signal.aborted && Number.isInteger(columns) && columns > 0 && Number.isInteger(rows2) && rows2 > 0) $$props.oninteraction?.({ type: "resize", columns, rows: rows2 });
            }
          });
          if (controller.signal.aborted) {
            dispose();
            return;
          }
          instance.update({
            label: $$props.label,
            appearance: terminalAppearance(host, reducedMotion.current),
            readOnly: readOnly()
          });
          instance.fit();
          $.set(runtime, instance);
          $.set(phase, "ready");
          announced = true;
          notify?.(instance);
          const focusRequested = focusAfterRetry;
          focusAfterRetry = false;
          if (focusRequested) {
            await tick();
            if (!controller.signal.aborted && document.activeElement === document.body) instance?.focus();
          }
        } catch {
          if (controller.signal.aborted) return;
          controller.abort();
          dispose();
          instance = void 0;
          $.set(runtime, void 0);
          $.set(phase, "error");
          if (announced) {
            announced = false;
            notify?.(null);
          }
        }
      })();
    });
    return () => {
      controller.abort();
      dispose();
      $.set(runtime, void 0);
      if (announced) notify?.(null);
    };
  });
  $.user_effect(() => {
    const live = $.get(runtime);
    if (!live) return;
    const readonly = readOnly(), reduced = reducedMotion.current, name = $$props.label;
    function refresh() {
      live.update({
        label: name,
        appearance: terminalAppearance(host, reduced),
        readOnly: readonly
      });
      live.fit();
    }
    refresh();
    const resize = new ResizeObserver(refresh);
    resize.observe(host);
    const appearance = new MutationObserver(refresh);
    for (let scope = root; scope; scope = scope.parentElement) appearance.observe(scope, {
      attributes: true,
      attributeFilter: [
        "data-theme",
        "data-color-scheme",
        "data-density",
        "class",
        "style"
      ]
    });
    let active = true;
    void document.fonts?.ready.then(() => {
      if (active) refresh();
    });
    return () => {
      active = false;
      resize.disconnect();
      appearance.disconnect();
    };
  });
  var section = root_4();
  var header = $.child(section);
  var p = $.child(header);
  var text = $.only_child(p, true);
  var node = $.sibling(p);
  {
    var consequent = ($$anchor2) => {
      var div = root_1();
      var node_1 = $.child(div);
      $.snippet(node_1, () => $$props.actions);
      $.reset(div);
      $.template_effect(($0) => $.set_class(div, 1, $0), [() => $.clsx(styles.actions())]);
      $.append($$anchor2, div);
    };
    $.if(node, ($$render) => {
      if ($$props.actions) $$render(consequent);
    });
  }
  $.reset(header);
  var div_1 = $.sibling(header, 2);
  let styles_1;
  var div_2 = $.child(div_1);
  var div_3 = $.child(div_2);
  $.bind_this(div_3, ($$value) => host = $$value, () => host);
  $.reset(div_2);
  var node_2 = $.sibling(div_2, 2);
  {
    var consequent_1 = ($$anchor2) => {
      var pre = root_2();
      var text_1 = $.only_child(pre, true);
      $.template_effect(
        ($0) => {
          $.set_attribute(pre, "aria-label", transcriptLabel());
          $.set_class(pre, 1, $0);
          $.set_text(text_1, transcript());
        },
        [() => $.clsx(styles.fallback())]
      );
      $.append($$anchor2, pre);
    };
    $.if(node_2, ($$render) => {
      if ($.get(phase) !== "ready") $$render(consequent_1);
    });
  }
  $.reset(div_1);
  var div_4 = $.sibling(div_1, 2);
  var span = $.child(div_4);
  var text_2 = $.only_child(span, true);
  var node_3 = $.sibling(span, 2);
  {
    var consequent_2 = ($$anchor2) => {
      Button($$anchor2, {
        size: "sm",
        variant: "secondary",
        onclick: (event) => {
          focusAfterRetry = event.currentTarget === document.activeElement;
          $.set(attempt, $.get(attempt) + 1);
        },
        children: ($$anchor3, $$slotProps) => {
          $.next();
          var text_3 = $.text();
          $.template_effect(() => $.set_text(text_3, retryLabel()));
          $.append($$anchor3, text_3);
        },
        $$slots: { default: true }
      });
    };
    $.if(node_3, ($$render) => {
      if ($.get(phase) === "error") $$render(consequent_2);
    });
  }
  $.reset(div_4);
  var node_4 = $.sibling(div_4, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var details = root_3();
      var summary = $.child(details);
      var text_4 = $.only_child(summary, true);
      var pre_1 = $.sibling(summary, 2);
      var text_5 = $.only_child(pre_1, true);
      $.reset(details);
      $.template_effect(
        ($0, $1) => {
          $.set_class(summary, 1, $0);
          $.set_text(text_4, transcriptLabel());
          $.set_class(pre_1, 1, $1);
          $.set_text(text_5, transcript());
        },
        [
          () => $.clsx(quietControl({
            focus: "inset",
            class: "cursor-pointer p-[var(--reddb-spatial-inset-md)] text-caption"
          })),
          () => $.clsx(styles.transcript())
        ]
      );
      $.append($$anchor2, details);
    };
    $.if(node_4, ($$render) => {
      if ($.get(phase) === "ready" && transcript()) $$render(consequent_3);
    });
  }
  $.reset(section);
  $.bind_this(section, ($$value) => root = $$value, () => root);
  $.template_effect(
    ($0, $1, $2, $3, $4, $5, $6, $7) => {
      $.set_attribute(section, "data-phase", $.get(phase));
      $.set_attribute(section, "aria-label", $$props.label);
      $.set_class(section, 1, $0);
      $.set_class(header, 1, $1);
      $.set_class(p, 1, $2);
      $.set_text(text, $$props.label);
      $.set_class(div_1, 1, $3);
      styles_1 = $.set_style(div_1, "", styles_1, { height: $4 });
      div_2.inert = $.get(phase) !== "ready";
      $.set_attribute(div_2, "aria-hidden", $.get(phase) !== "ready");
      $.set_class(div_2, 1, $5);
      $.set_class(div_3, 1, $6);
      $.set_class(div_4, 1, $7);
      $.set_text(text_2, $.get(phase) === "error" ? errorLabel() : $.get(phase) === "ready" ? readyLabel() : loadingLabel());
    },
    [
      () => $.clsx(styles.root({ class: $$props.class })),
      () => $.clsx(styles.header()),
      () => $.clsx(styles.title()),
      () => $.clsx(styles.body()),
      () => `calc(var(--reddb-spatial-control-height-md) * ${Math.max(3, Math.min(40, Number.isFinite(rows()) ? rows() : 10))})`,
      () => $.clsx(styles.engine()),
      () => $.clsx(styles.mount()),
      () => $.clsx(styles.footer())
    ]
  );
  $.append($$anchor, section);
  $.pop();
}
export {
  TerminalSession as default
};
