import { redirect } from '@sveltejs/kit';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { auth } from '#lib/server/auth.js';

/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	// Looks up the session from the request cookie and expose it to every load/action
	const session = await auth.api.getSession({ headers: event.request.headers });
	event.locals.user = session?.user ?? null;
	event.locals.session = session?.session ?? null;

	// Logged out users can't reach /todos, /done or /todo/
	const path = event.url.pathname;
	const isProtected = path.startsWith('/todos') || path.startsWith('/done') || path.startsWith('/todo/');
	if (isProtected && !event.locals.user) {
		redirect(303, '/');
	}

	// BetterAuth endpoints under /api/auth/*
	return svelteKitHandler({ event, resolve, auth, building });
}
