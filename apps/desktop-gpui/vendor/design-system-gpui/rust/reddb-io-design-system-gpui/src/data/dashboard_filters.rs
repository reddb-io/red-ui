/// Dashboard-scoped draft and applied queries. Keep this in the owning view or a shared Entity.
pub struct DashboardFilters<T> {
    initial: T,
    draft: T,
    applied: T,
}

impl<T: Clone> DashboardFilters<T> {
    /// Sets the initial query restored by clear.
    pub fn new(initial: T) -> Self {
        Self {
            draft: initial.clone(),
            applied: initial.clone(),
            initial,
        }
    }
    /// Values currently displayed in the filter controls.
    pub fn draft(&self) -> &T {
        &self.draft
    }
    /// Query shared by the active results.
    pub fn applied(&self) -> &T {
        &self.applied
    }
    /// Changes only the draft until the next apply.
    pub fn edit(&mut self, query: T) {
        self.draft = query;
    }
    /// Commits the complete draft as one query.
    pub fn apply(&mut self) {
        self.applied = self.draft.clone();
    }
    /// Changes one dimension immediately, preserving unrelated draft edits.
    /// The update must be pure and change only the targeted fields.
    pub fn refine(&mut self, update: impl Fn(&mut T)) {
        let mut applied = self.applied.clone();
        let mut draft = self.draft.clone();
        update(&mut applied);
        update(&mut draft);
        self.applied = applied;
        self.draft = draft;
    }

    /// Restores both views of the query to their initial values.
    pub fn clear(&mut self) {
        self.draft = self.initial.clone();
        self.apply();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn refining_a_project_preserves_a_pending_period_until_apply() {
        let mut filters = DashboardFilters::new(("", false));
        filters.edit(("draft", true));
        filters.refine(|q| q.0 = "Design System");
        assert_eq!(filters.applied(), &("Design System", false));
        assert_eq!(filters.draft(), &("Design System", true));
        filters.refine(|q| q.0 = "");
        filters.apply();
        assert_eq!(filters.applied(), &("", true));
        filters.clear();
        assert_eq!(filters.applied(), &("", false));
        assert_eq!(filters.draft(), filters.applied());
    }
}
