import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ locals }) {
	// Already logged in -> Skips the splash page
	if (locals.user) redirect(303, '/todos');
}
