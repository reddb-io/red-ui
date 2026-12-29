/*! @license Built-in icon geometry: Copyright (c) 2026 Lucide Icons and Contributors.
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
 * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
 * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
 * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
 * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 */
import type { BuiltinIconName } from "./icon";
export type GlyphNode = {
    d: string;
    fill?: "currentColor";
} | {
    cx: string;
    cy: string;
    r: string;
} | {
    x: string;
    y: string;
    width: string;
    height: string;
    rx: string;
    ry?: string;
};
/** Renderer-independent Lucide geometry on the 24-unit viewBox. */
export declare const BUILTIN_GLYPHS: Readonly<Record<BuiltinIconName, readonly GlyphNode[]>>;
