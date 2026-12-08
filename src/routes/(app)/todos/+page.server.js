import { fail } from '@sveltejs/kit';
import {
	listTodos,
	createTodo,
	setTodoDone,
	listCategories,
	createCategory,
	deleteCategory
} from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const userId = getUserId(locals);
	const todos = await listTodos(userId, { done: false });
	const categories = await listCategories(userId);
	return { todos, categories };
}

/** @type {import('./$types').Actions} */
export const actions = {
	// add a new todo
	create: async ({ request, locals }) => {
		const form = await request.formData();
		const text = form.get('text');

		const id = await createTodo(getUserId(locals), text);
		if (!id) {
			return fail(400, { error: 'Please type something first.' });
		}
	},

	// checkbox -> mark as done
	done: async ({ request, locals }) => {
		const form = await request.formData();
		await setTodoDone(getUserId(locals), String(form.get('id')), true);
	},

	// New chip - should think about this
	createCategory: async ({ request, locals }) => {
		const form = await request.formData();
		const id = await createCategory(getUserId(locals), form.get('name'));
		if (!id) {
			return fail(400, { categoryError: 'That category is empty or already exists.' });
		}
	},

	// x on a chip -> todos in it stays, loses the category
	deleteCategory: async ({ request, locals }) => {
		const form = await request.formData();
		await deleteCategory(getUserId(locals), String(form.get('id')));
	}
};
