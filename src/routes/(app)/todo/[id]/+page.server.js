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

// saves text and category from the form 
/**
 * @param {string} userId
 * @param {string} id
 * @param {FormData} form
 */
async function saveForm(userId, id, form) {
	const ok = await updateTodoText(userId, id, form.get('text'));
	if (!ok) return "Couldn't save. The todo can't be empty.";

	const catOk = await setTodoCategory(userId, id, String(form.get('category') ?? ''));
	if (!catOk) return "Couldn't save. That category doesn't exist anymore.";
	return null;
}

// page to go back to /todos or /done
/**
 * @param {boolean} done
 * @param {FormData} form
 */
function backTo(done, form) {
	const category = String(form.get('category') ?? '');
	const page = done ? '/done' : '/todos';
	return category ? `${page}/${category}` : page;
}

/** @type {import('./$types').Actions} */
export const actions = {
	// save 
	save: async ({ request, locals, params }) => {
		const userId = getUserId(locals);
		const form = await request.formData();
		const err = await saveForm(userId, params.id, form);
		if (err) return fail(400, { error: err });

		const todo = await getTodo(userId, params.id);
		redirect(303, backTo(todo?.done ?? false, form));
	},

	// mark as done should save edits too
	done: async ({ request, locals, params }) => {
		const userId = getUserId(locals);
		const form = await request.formData();
		const err = await saveForm(userId, params.id, form);
		if (err) return fail(400, { error: err });

		await setTodoDone(userId, params.id, true);
		redirect(303, backTo(false, form));
	},

	// mark as not done 
	notDone: async ({ request, locals, params }) => {
		const userId = getUserId(locals);
		const form = await request.formData();
		const err = await saveForm(userId, params.id, form);
		if (err) return fail(400, { error: err });

		await setTodoDone(userId, params.id, false);
		redirect(303, backTo(false, form));
	}
};
