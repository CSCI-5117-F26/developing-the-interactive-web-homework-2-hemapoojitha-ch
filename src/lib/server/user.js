import { redirect } from '@sveltejs/kit';

/**
 * Returns the logged in user's id or back to the login page
 * @param {App.Locals} locals
 */
export function getUserId(locals) {
	if (!locals.user) redirect(303, '/');
	return locals.user.id;
}
