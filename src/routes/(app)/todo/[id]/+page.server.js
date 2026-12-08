import { error, fail, redirect } from '@sveltejs/kit';
import { getTodo, updateTodoText, setTodoDone } from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params }) {
	const todo = await getTodo(getUserId(locals), params.id);
	// wrong id or someone else's todo
	if (!todo) {
		error(404, 'Todo not found');
	}
	return { todo };
}

/** @type {import('./$types').Actions} */
export const actions = {
	save: async ({ request, locals, params }) => {
		const form = await request.formData();
		const ok = await updateTodoText(getUserId(locals), params.id, form.get('text'));
		if (!ok) {
			return fail(400, { error: "Couldn't save. The todo can't be empty." });
		}
		return { saved: true };
	},

	done: async ({ locals, params }) => {
		await setTodoDone(getUserId(locals), params.id, true);
		redirect(303, '/todos');
	},

	// mark as not done
	notDone: async ({ locals, params }) => {
		await setTodoDone(getUserId(locals), params.id, false);
	}
};
