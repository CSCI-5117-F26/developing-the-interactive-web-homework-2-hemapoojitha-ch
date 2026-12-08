import { error, fail, redirect } from '@sveltejs/kit';
import {
	getTodo,
	updateTodoText,
	setTodoDone,
	setTodoCategory,
	listCategories
} from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals, params }) {
	const userId = getUserId(locals);
	const todo = await getTodo(userId, params.id);
	// wrong id or someone else's todo
	if (!todo) {
		error(404, 'Todo not found');
	}
	// category dropdown
	const categories = await listCategories(userId);
	return { todo, categories };
}

/** @type {import('./$types').Actions} */
export const actions = {
	save: async ({ request, locals, params }) => {
		const userId = getUserId(locals);
		const form = await request.formData();
		const ok = await updateTodoText(userId, params.id, form.get('text'));
		if (!ok) {
			return fail(400, { error: "Couldn't save. The todo can't be empty." });
		}

		const catOk = await setTodoCategory(userId, params.id, String(form.get('category') ?? ''));
		if (!catOk) {
			return fail(400, { error: "Couldn't save. That category doesn't exist anymore." });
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
