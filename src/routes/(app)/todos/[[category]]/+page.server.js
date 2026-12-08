import { fail, error, redirect } from '@sveltejs/kit';
import {
	listTodos,
	createTodo,
	setTodoDone,
	listCategories,
	getCategory,
	createCategory,
	deleteCategory
} from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

// /todos -> all, /todos/:category -> only that category
/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params }) {
	const userId = getUserId(locals);

	let category = null;
	if (params.category) {
		category = await getCategory(userId, params.category);
		if (!category) error(404, 'Category not found');
	}

	const todos = await listTodos(userId, { done: false, categoryId: category?.id });
	const categories = await listCategories(userId);
	return { todos, categories, category };
}

/** @type {import('./$types').Actions} */
export const actions = {
	// adding a new todo -> goes into the category we are in
	create: async ({ request, locals, params }) => {
		const form = await request.formData();
		const text = form.get('text');

		const id = await createTodo(getUserId(locals), text, params.category);
		if (!id) {
			return fail(400, { error: 'Please type something first.' });
		}
	},

	// mark as done
	done: async ({ request, locals }) => {
		const form = await request.formData();
		await setTodoDone(getUserId(locals), String(form.get('id')), true);
	},

	// add a category
	createCategory: async ({ request, locals }) => {
		const form = await request.formData();
		const id = await createCategory(getUserId(locals), form.get('name'));
		if (!id) {
			return fail(400, { categoryError: 'That category is empty or already exists.' });
		}
		// go to the new category page
		redirect(303, `/todos/${id}`);
	},

	// x -> todos in it stays, they lose the category
	deleteCategory: async ({ request, locals, params }) => {
		const form = await request.formData();
		const id = String(form.get('id'));
		await deleteCategory(getUserId(locals), id);

		if (id === params.category) redirect(303, '/todos');
	}
};
