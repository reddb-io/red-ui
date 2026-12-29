/** The Theme's type role utilities (text-display … text-tag), by role name. */
export declare const TYPE_ROLE_UTILITIES: readonly ["display", "title", "heading", "subheading", "lead", "body", "label", "code", "caption", "eyebrow", "tag"];
/** The tailwind-variants config every type-role recipe passes as its second argument. */
export declare const typeRoleMerge: {
    twMergeConfig: {
        extend: {
            classGroups: {
                "font-size": {
                    text: string[];
                }[];
                "font-weight": {
                    font: string[];
                }[];
                "reddb-lift": string[];
            };
        };
    };
};
