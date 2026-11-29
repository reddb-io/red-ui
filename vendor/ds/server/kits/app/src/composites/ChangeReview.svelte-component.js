import * as $ from "svelte/internal/server";
import { Button, StatusIndicator } from "@reddb-io/design-system/base";
import { changeReview } from "../change-review.variants.js";
import { reviewChanges } from "../core/change-review.js";
function ChangeReview($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      title,
      items,
      applying = false,
      blockedReason,
      onapplyrequest,
      ondiscardrequest,
      beforeLabel = "Before",
      afterLabel = "After",
      applyLabel = "Apply changes",
      discardLabel = "Discard all",
      discardItemLabel = "Discard",
      emptyLabel = "No pending changes",
      pendingLabel = "Pending",
      applyingLabel = "Applying",
      appliedLabel = "Applied",
      failedLabel = "Failed",
      headingLevel = 2,
      class: className
    } = $$props;
    const s = changeReview();
    const review = $.derived(() => reviewChanges(items));
    const busy = $.derived(() => applying || review().applying);
    const states = $.derived(() => ({
      pending: pendingLabel,
      applying: applyingLabel,
      applied: appliedLabel,
      failed: failedLabel
    }));
    $$renderer2.push(`<section data-change-review=""${$.attr("aria-label", title)}${$.attr("aria-busy", busy())}${$.attr_class($.clsx(s.root({ class: className })))}>`);
    $.element(
      $$renderer2,
      `h${headingLevel}`,
      () => {
        $$renderer2.push(`${$.attr_class($.clsx(s.title()))}`);
      },
      () => {
        $$renderer2.push(`${$.escape(title)}`);
      }
    );
    $$renderer2.push(` <ol${$.attr_class($.clsx(s.list()))}><!--[-->`);
    const each_array = $.ensure_array_like(review().items);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      $$renderer2.push(`<li${$.attr("data-review-change", item.id)}${$.attr("data-state", item.state ?? "pending")}${$.attr_class($.clsx(s.item()))}><div${$.attr_class($.clsx(s.header()))}><span${$.attr_class($.clsx(s.name()))}>${$.escape(item.label)}</span>`);
      StatusIndicator($$renderer2, {
        label: states()[item.state ?? "pending"],
        tone: item.state === "failed" ? "danger" : item.state === "applied" ? "success" : "neutral"
      });
      $$renderer2.push(`<!----> `);
      if (ondiscardrequest && item.state !== "applied") {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          variant: "ghost",
          size: "sm",
          disabled: busy(),
          "aria-label": `${discardItemLabel} ${item.label}`,
          onclick: () => ondiscardrequest?.([item.id]),
          children: ($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(discardItemLabel)}`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div> `);
      if (item.description) {
        $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>${$.escape(item.description)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <dl${$.attr_class($.clsx(s.comparison()))}><div${$.attr_class($.clsx(s.pair()))}><dt${$.attr_class($.clsx(s.term()))}>${$.escape(beforeLabel)}</dt> <dd${$.attr_class($.clsx(s.value()))}>${$.escape(item.before)}</dd></div> <div${$.attr_class($.clsx(s.pair()))}><dt${$.attr_class($.clsx(s.term()))}>${$.escape(afterLabel)}</dt> <dd${$.attr_class($.clsx(s.value()))}>${$.escape(item.after)}</dd></div></dl> `);
      if (item.error) {
        $$renderer2.push(`<!--[0--><p role="alert"${$.attr_class($.clsx(s.error()))}>${$.escape(item.error)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ol> `);
    if (!items.length) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>${$.escape(emptyLabel)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (blockedReason) {
      $$renderer2.push(`<!--[0--><p${$.attr_class($.clsx(s.context()))}>${$.escape(blockedReason)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (onapplyrequest || ondiscardrequest) {
      $$renderer2.push(`<!--[0--><div${$.attr_class($.clsx(s.actions()))}>`);
      if (ondiscardrequest) {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          variant: "ghost",
          disabled: busy() || !review().actionable.length,
          onclick: () => ondiscardrequest?.([...review().actionable]),
          children: ($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(discardLabel)}`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (onapplyrequest) {
        $$renderer2.push("<!--[0-->");
        Button($$renderer2, {
          disabled: busy() || !!blockedReason || !review().actionable.length,
          loading: busy(),
          onclick: () => onapplyrequest?.([...review().actionable]),
          children: ($$renderer3) => {
            $$renderer3.push(`<!---->${$.escape(applyLabel)}`);
          },
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section>`);
  });
}
export {
  ChangeReview as default
};
