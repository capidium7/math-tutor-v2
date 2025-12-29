export const enrichTaxonomyWithCounts = (categories) => {
    let total = 0;
    for (const cat of categories) {
        cat.allQuestionIds = [];

        // Handle both recursive children and flat tags
        const subItems = cat.children || cat.tags;

        if (subItems && subItems.length > 0) {
            if (cat.tags) {
                // Tags are leaves
                for (const tag of cat.tags) {
                    tag.count = tag.questions ? tag.questions.length : 0;
                    if (tag.questions) {
                        tag.allQuestionIds = tag.questions.map(q => q.id);
                        cat.allQuestionIds.push(...tag.allQuestionIds);
                    }
                }
            } else {
                // Recursive children
                enrichTaxonomyWithCounts(cat.children);
                cat.children.forEach(child => {
                    if (child.allQuestionIds) {
                        cat.allQuestionIds.push(...child.allQuestionIds);
                    }
                });
            }
        } else {
            // Leaf node (fallback)
            if (cat.questions) {
                cat.allQuestionIds = cat.questions.map(q => q.id);
            }
        }

        // Deduplicate IDs to get unique count for this category
        cat.allQuestionIds = [...new Set(cat.allQuestionIds)];
        cat.count = cat.allQuestionIds.length;

        total += cat.count;
    }
    return total;
};
