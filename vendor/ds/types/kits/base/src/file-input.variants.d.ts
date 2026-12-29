import { type VariantProps } from "./tv";
import { type InputSize } from "./input.variants";
export declare const fileInput: import("tailwind-variants").TVReturnType<{
    size: Record<InputSize, {
        choose: string;
        filename: string;
        field: string;
        control: string;
    } | {
        choose: string;
        filename: string;
        field: string;
        control: string;
    } | {
        choose: "px-[var(--reddb-spatial-inset-sm)]";
        filename: "px-[var(--reddb-spatial-inset-sm)]";
        field: string;
        control: string;
    } | {
        choose: "px-[var(--reddb-spatial-inset-md)]";
        filename: "px-[var(--reddb-spatial-inset-md)]";
        field: string;
        control: string;
    }>;
}, {
    root: string;
    field: string;
    frame: string;
    control: string;
    face: string;
    choose: string;
    filename: string;
}, undefined, {
    size: Record<InputSize, {
        choose: string;
        filename: string;
        field: string;
        control: string;
    } | {
        choose: string;
        filename: string;
        field: string;
        control: string;
    } | {
        choose: "px-[var(--reddb-spatial-inset-sm)]";
        filename: "px-[var(--reddb-spatial-inset-sm)]";
        field: string;
        control: string;
    } | {
        choose: "px-[var(--reddb-spatial-inset-md)]";
        filename: "px-[var(--reddb-spatial-inset-md)]";
        field: string;
        control: string;
    }>;
}, {
    root: string;
    field: string;
    frame: string;
    control: string;
    face: string;
    choose: string;
    filename: string;
}, import("tailwind-variants").TVReturnTypeLike<{
    size: Record<InputSize, {
        choose: string;
        filename: string;
        field: string;
        control: string;
    } | {
        choose: string;
        filename: string;
        field: string;
        control: string;
    } | {
        choose: "px-[var(--reddb-spatial-inset-sm)]";
        filename: "px-[var(--reddb-spatial-inset-sm)]";
        field: string;
        control: string;
    } | {
        choose: "px-[var(--reddb-spatial-inset-md)]";
        filename: "px-[var(--reddb-spatial-inset-md)]";
        field: string;
        control: string;
    }>;
}, {
    root: string;
    field: string;
    frame: string;
    control: string;
    face: string;
    choose: string;
    filename: string;
}>>;
export type FileInputVariants = VariantProps<typeof fileInput>;
