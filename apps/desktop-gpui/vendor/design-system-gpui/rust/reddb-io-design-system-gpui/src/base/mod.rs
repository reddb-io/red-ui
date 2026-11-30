mod choice;
mod divider;
mod progress;
pub(crate) mod roving;
mod selection;

pub use crate::{
    Appearance, ButtonStyle, Color, Density, IconName, Palette, Scheme, Spacing, TextRole,
};
pub use choice::{Checkbox, CheckboxState, RadioGroup, RadioOption, Switch};
pub use divider::{Divider, DividerOrientation};
pub use progress::{Progress, RadialProgress, Tone};
pub use selection::{Combobox, Select, SelectOption, Selection, SelectionField};

fn label_size(appearance: &Appearance) -> gpui_kit::Pixels {
    appearance
        .system
        .tokens
        .typography()
        .label
        .map_or_else(|| appearance.text_size(TextRole::Body), gpui_kit::px)
}
