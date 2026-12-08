import { listTodos, setTodoDone } from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const todos = await listTodos(getUserId(locals), { done: true });
	return { todos };
}

/** @type {import('./$types').Actions} */
export const actions = {
	// undo button
	undo: async ({ request, locals }) => {
		const form = await request.formData();
		await setTodoDone(getUserId(locals), String(form.get('id')), false);
	}
};
