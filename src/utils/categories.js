/** @format */

// A recipe's categories as a list. Older recipes only have a single "category".
export const tagsOf = (recipe) => {
	if (Array.isArray(recipe?.categories) && recipe.categories.length > 0) return recipe.categories;
	return recipe?.category ? [recipe.category] : [];
};

export const normalizeTag = (text) => String(text || '').trim().toLowerCase();
