import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	MONGODB_URI: { description: 'MongoDB Atlas connection string' },
	BETTER_AUTH_SECRET: { description: 'Secret used by Better Auth to sign sessions' },
	BETTER_AUTH_URL: { description: 'Base URL of the app (localhost in dev, Vercel URL in prod)' },
	GITHUB_CLIENT_ID: { description: 'GitHub OAuth app client ID' },
	GITHUB_CLIENT_SECRET: { description: 'GitHub OAuth app client secret' }
});
