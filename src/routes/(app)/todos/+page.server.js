import { fail } from '@sveltejs/kit';
import { listTodos, createTodo, setTodoDone } from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const todos = await listTodos(getUserId(locals), { done: false });
	return { todos };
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
	}
};
