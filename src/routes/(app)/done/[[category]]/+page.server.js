import { error } from '@sveltejs/kit';
import {
	listTodos,
	setTodoDone,
	deleteDoneTodo,
	listCategories,
	getCategory
} from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

// /done -> all, /done/:category -> only that category
/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params }) {
	const userId = getUserId(locals);

	let category = null;
	if (params.category) {
		category = await getCategory(userId, params.category);
		if (!category) error(404, 'Category not found');
	}

	const todos = await listTodos(userId, { done: true, categoryId: category?.id });
	const categories = await listCategories(userId);
	return { todos, categories, category };
}

/** @type {import('./$types').Actions} */
export const actions = {
	// undo button
	undo: async ({ request, locals }) => {
		const form = await request.formData();
		await setTodoDone(getUserId(locals), String(form.get('id')), false);
	},

	// delete button
	delete: async ({ request, locals }) => {
		const form = await request.formData();
		await deleteDoneTodo(getUserId(locals), String(form.get('id')));
	}
};
