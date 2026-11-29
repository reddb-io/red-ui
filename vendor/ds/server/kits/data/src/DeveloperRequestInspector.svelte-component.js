import * as $ from "svelte/internal/server";
import { Badge, Button, DescriptionList, Input, Tabs } from "@reddb-io/design-system/base";
import { ListRow, Toolbar } from "@reddb-io/design-system/app";
import {
  filterDeveloperRequests,
  formatRequestDuration,
  formatRequestDetails,
  developerRequestStatusTone
} from "./developer-panel.js";
import { developerPanelClasses as styles } from "./developer-panel.variants.js";
function DeveloperRequestInspector($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      requests,
      onrequestschange,
      requestActions,
      children: extraTools
    } = $$props;
    let filter = "";
    let selected = null;
    let copyMessage = "";
    let tab = "request";
    const tabItems = $.derived(() => [
      { value: "request", label: "Request" },
      { value: "response", label: "Response" },
      { value: "headers", label: "Headers" },
      { value: "timing", label: "Timing" },
      ...extraTools ? [{ value: "tools", label: "Tools" }] : []
    ]);
    const filtered = $.derived(() => filterDeveloperRequests([...requests].reverse(), filter));
    const active = $.derived(() => filtered().find((item) => item.id === selected) ?? filtered()[0]);
    function selectTab(value) {
      if (value === "request" || value === "response" || value === "headers" || value === "timing" || value === "tools") tab = value;
    }
    async function copyDetails() {
      if (!active() || tab === "tools") return;
      try {
        await navigator.clipboard.writeText(formatRequestDetails(active(), tab));
        copyMessage = "Copied.";
      } catch {
        copyMessage = "Copy failed.";
      }
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div${$.attr_class(`${styles.content} h-full`)}><div${$.attr_class($.clsx(styles.list))} role="region" aria-label="Requests" tabindex="0"><div${$.attr_class($.clsx(styles.listToolbar))}>`);
      Input($$renderer3, {
        controlSize: "sm",
        type: "search",
        "aria-label": "Filter requests",
        placeholder: "Filter requests",
        get value() {
          return filter;
        },
        set value($$value) {
          filter = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!---->`);
      if (onrequestschange) {
        $$renderer3.push("<!--[0-->");
        Button($$renderer3, {
          variant: "ghost",
          size: "sm",
          class: "shrink-0 whitespace-nowrap",
          "aria-label": "Clear requests",
          onclick: () => onrequestschange?.([]),
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Clear`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div> <div${$.attr_class($.clsx(styles.listRows))} role="region" aria-label="Request list" tabindex="0">`);
      if (filtered().length === 0) {
        $$renderer3.push(`<!--[0--><p${$.attr_class(`${styles.detail} ${styles.muted}`)}>${$.escape(requests.length ? "No requests match the filter." : "No requests recorded.")}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <!--[-->`);
      const each_array = $.ensure_array_like(filtered());
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        {
          let leading = function($$renderer4) {
            $$renderer4.push(`<span class="flex items-center gap-[var(--reddb-spatial-gap-sm)]">`);
            if (item.timeLabel) {
              $$renderer4.push(`<!--[0--><span${$.attr_class(`${styles.muted} max-w-[10ch] shrink-0 truncate`)}${$.attr("title", item.timeLabel)}>${$.escape(item.timeLabel)}</span>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
            if (item.source) {
              $$renderer4.push(`<!--[0--><span${$.attr_class(`${styles.muted} max-w-[8ch] shrink-0 truncate`)}${$.attr("title", item.source)}>${$.escape(item.source)}</span>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></span>`);
          }, children = function($$renderer4) {
            $$renderer4.push(`<span class="flex min-w-0 items-center gap-[var(--reddb-spatial-gap-sm)]"><span class="shrink-0">${$.escape(item.method)}</span><span class="min-w-0 truncate">${$.escape(item.target)}</span></span>`);
          }, trailing = function($$renderer4) {
            Badge($$renderer4, {
              tone: developerRequestStatusTone(item.status),
              children: ($$renderer5) => {
                $$renderer5.push(`<!---->${$.escape(item.status)}`);
              },
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----><span${$.attr_class($.clsx(styles.muted))}>${$.escape(formatRequestDuration(item.durationMs))}</span>`);
          };
          ListRow($$renderer3, {
            size: "sm",
            selected: active()?.id === item.id,
            "aria-pressed": active()?.id === item.id,
            class: `${styles.row} py-0`,
            onclick: () => selected = item.id,
            leading,
            children,
            trailing,
            $$slots: { leading: true, default: true, trailing: true }
          });
        }
      }
      $$renderer3.push(`<!--]--></div></div> <div${$.attr_class($.clsx(styles.detail))} role="region" aria-label="Request details" tabindex="0">`);
      if (active()) {
        $$renderer3.push(`<!--[0--><div data-developer-request-summary=""${$.attr_class($.clsx(styles.summary))}><span>${$.escape(active().method)}</span><span${$.attr_class($.clsx(styles.summaryTarget))}${$.attr("title", active().target)}>${$.escape(active().target)}</span>`);
        Badge($$renderer3, {
          tone: developerRequestStatusTone(active().status),
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->${$.escape(active().status)}`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----><span${$.attr_class($.clsx(styles.muted))}>${$.escape(formatRequestDuration(active().durationMs))}</span>`);
        if (requestActions) {
          $$renderer3.push(`<!--[0--><div${$.attr_class($.clsx(styles.requestActions))}>`);
          requestActions($$renderer3, active());
          $$renderer3.push(`<!----></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      {
        let actions = function($$renderer4) {
          if (active() && tab !== "tools") {
            $$renderer4.push("<!--[0-->");
            Toolbar($$renderer4, {
              label: "Request actions",
              size: "sm",
              class: styles.tabActions,
              items: [{ id: "copy", label: "Copy details", onselect: copyDetails }]
            });
          } else {
            $$renderer4.push("<!--[-1-->");
          }
          $$renderer4.push(`<!--]--> <span class="sr-only" role="status">${$.escape(copyMessage)}</span>`);
        }, children = function($$renderer4, { value: panel }) {
          if (panel === "tools" && extraTools) {
            $$renderer4.push("<!--[0-->");
            extraTools($$renderer4);
            $$renderer4.push(`<!---->`);
          } else if (!active()) {
            $$renderer4.push(`<!--[1--><p${$.attr_class($.clsx(styles.muted))}>Select a request to inspect it.</p>`);
          } else if (panel === "headers") {
            $$renderer4.push(`<!--[2--><div${$.attr_class($.clsx(styles.stack))}><div><p class="font-medium">Response headers</p>`);
            if (active().responseHeaders?.length) {
              $$renderer4.push("<!--[0-->");
              DescriptionList($$renderer4, {
                gap: "sm",
                items: active().responseHeaders.map(([term, detail]) => ({ term, detail }))
              });
            } else {
              $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>Not available.</p>`);
            }
            $$renderer4.push(`<!--]--></div> <div><p class="font-medium">Request headers</p>`);
            if (active().requestHeaders?.length) {
              $$renderer4.push("<!--[0-->");
              DescriptionList($$renderer4, {
                gap: "sm",
                items: active().requestHeaders.map(([term, detail]) => ({ term, detail }))
              });
            } else {
              $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>Not available.</p>`);
            }
            $$renderer4.push(`<!--]--></div></div>`);
          } else if (panel === "timing") {
            $$renderer4.push(`<!--[3--><div${$.attr_class($.clsx(styles.stack))}><p>Total: ${$.escape(formatRequestDuration(active().durationMs))}</p> `);
            if (active().phases?.length) {
              $$renderer4.push(`<!--[0--><table><caption class="sr-only">Measured phases</caption><thead><tr><th${$.attr_class($.clsx(styles.cell))}>Phase</th><th${$.attr_class($.clsx(styles.cell))}>Start</th><th${$.attr_class($.clsx(styles.cell))}>Duration</th></tr></thead><tbody><!--[-->`);
              const each_array_1 = $.ensure_array_like(active().phases);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let phase = each_array_1[$$index_1];
                $$renderer4.push(`<tr><th scope="row"${$.attr_class($.clsx(styles.cell))}>${$.escape(phase.label)}</th><td${$.attr_class($.clsx(styles.cell))}>${$.escape(formatRequestDuration(phase.startMs))}</td><td${$.attr_class($.clsx(styles.cell))}>${$.escape(formatRequestDuration(phase.durationMs))}</td></tr>`);
              }
              $$renderer4.push(`<!--]--></tbody></table>`);
            } else {
              $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>Timing phases not available.</p>`);
            }
            $$renderer4.push(`<!--]--> `);
            if (active().connection?.length) {
              $$renderer4.push(`<!--[0--><div><p class="font-medium">Connection</p>`);
              DescriptionList($$renderer4, {
                gap: "sm",
                items: active().connection.map(([term, detail]) => ({ term, detail }))
              });
              $$renderer4.push(`<!----></div>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
          } else {
            $$renderer4.push("<!--[-1-->");
            const headers = panel === "request" ? active().requestHeaders : active().responseHeaders;
            const body = panel === "request" ? active().requestBody : active().responseBody;
            $$renderer4.push(`<div${$.attr_class($.clsx(styles.stack))}><p${$.attr_class($.clsx(styles.text))}>${$.escape(active().method)} ${$.escape(active().target)} \xB7 ${$.escape(active().status)}</p> `);
            if (active().error && panel === "response") {
              $$renderer4.push(`<!--[0--><p>${$.escape(active().error)}</p>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <div><p class="font-medium">Headers</p>`);
            if (headers?.length) {
              $$renderer4.push("<!--[0-->");
              DescriptionList($$renderer4, {
                gap: "sm",
                items: headers.map(([term, detail]) => ({ term, detail }))
              });
            } else {
              $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>Not available.</p>`);
            }
            $$renderer4.push(`<!--]--></div> <div><p class="font-medium">Body</p>`);
            if (body !== void 0) {
              $$renderer4.push(`<!--[0--><pre${$.attr_class($.clsx(styles.text))}>${$.escape(body)}</pre>`);
            } else {
              $$renderer4.push(`<!--[-1--><p${$.attr_class($.clsx(styles.muted))}>Not available.</p>`);
            }
            $$renderer4.push(`<!--]--></div></div>`);
          }
          $$renderer4.push(`<!--]-->`);
        };
        Tabs($$renderer3, {
          label: "Request views",
          items: tabItems(),
          triggerClass: "text-caption",
          value: tab,
          onvaluechange: selectTab,
          class: styles.tabs,
          contentClass: styles.detailBody,
          actions,
          children,
          $$slots: { actions: true, default: true }
        });
      }
      $$renderer3.push(`<!----></div></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  DeveloperRequestInspector as default
};
