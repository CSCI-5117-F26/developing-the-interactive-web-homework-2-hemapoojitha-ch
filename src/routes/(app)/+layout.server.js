import { redirect } from '@sveltejs/kit';

// checks every page inside the (app): /todos, /done, /todo/:id
/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
	if (!locals.user) redirect(303, '/');
	return { user: { name: locals.user.name, email: locals.user.email } };
}
