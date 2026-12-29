import type { Tone } from "@reddb-io/design-system/base";
export declare function sidebarBadge(value: number | string, tone?: Tone, rail?: {
    badge(): string;
}): {
    readonly tone: "neutral" | "info" | "success" | "warning" | "danger";
    readonly variant: "filled";
    readonly size: "2xs";
    readonly className: string | undefined;
} | {
    readonly tone: "neutral" | "info" | "success" | "warning" | "danger";
    readonly variant: "tinted";
    readonly size: "3xs";
    readonly className: "min-h-0 min-w-[var(--reddb-spatial-control-height-3xs)] rounded-full border-0 text-tag font-medium numeric leading-tight";
};
