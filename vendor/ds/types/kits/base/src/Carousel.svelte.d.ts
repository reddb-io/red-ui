import type { Snippet } from "svelte";
import type { CarouselSlideContract } from "./core/carousel";
import type { ImageAsset } from "./image.variants";
export interface CarouselSlide extends CarouselSlideContract {
    /** Visible meaning included in the slide's accessible position label. */
    label: string;
    /** Caller-owned slide content. Omitted, the slide renders its `image`. */
    content?: Snippet;
    /**
     * The slide as an image the app's pipeline produced, rendered through the Base Image (lazy
     * unless it opens the Carousel with `priority`); ignored when `content` is given.
     */
    image?: ImageAsset;
}
export interface CarouselViewportContext {
    /** Slides in caller-owned document order. */
    slides: readonly CarouselSlide[];
    /** Current zero-based index; zero for an empty carousel. */
    active: number;
    /** Whether automatic rotation is running. */
    playing: boolean;
    /** Initial slide index, used to prioritize its image. */
    firstIndex: number;
}
import type { CarouselContract } from "./core/contracts/carousel";
import type { HTMLAttributes } from "svelte/elements";
interface Props extends CarouselContract, Omit<HTMLAttributes<HTMLDivElement>, "children" | "class" | "onchange"> {
    /** Caller-owned slides in stable document order. */
    slides: readonly CarouselSlide[];
    /** Replaces the default slide drawing while keeping canonical navigation and rotation. The renderer owns slide semantics, inactive content exclusion and image priority. */
    viewport?: Snippet<[CarouselViewportContext]>;
    /** Called with the selected zero-based index after a user or timer selects a slide. */
    onvaluechange?: (index: number) => void;
    /** @deprecated Renamed `onvaluechange` (ADR 0026); removed next release. */
    onchange?: (index: number) => void;
    /** Extra classes merged onto the carousel region. */
    class?: string;
}
declare const Carousel: import("svelte").Component<Props, {}, "">;
type Carousel = ReturnType<typeof Carousel>;
export default Carousel;
