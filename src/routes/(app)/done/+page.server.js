import { listTodos } from '#lib/server/todos.js';
import { getUserId } from '#lib/server/user.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const todos = await listTodos(getUserId(locals), { done: true });
	return { todos };
}
