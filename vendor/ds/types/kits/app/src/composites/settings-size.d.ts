import { type ControlSize, type FieldSize } from "@reddb-io/design-system/base";
/**
 * The size of the settings part around this one and the step of the controls it sits among, read
 * once as the part is created. A part that names its size, or stands in one that does, gives it to
 * what it holds.
 */
export declare function settingsSize(own: FieldSize | undefined): {
    around: FieldSize | undefined;
    group: ControlSize | undefined;
};
