import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	out: './drizzle',
	schema: './src/lib/db/schema.ts',
	dialect: 'sqlite',
	driver: 'd1-http',
	dbCredentials: {
		accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? '',
		databaseId: '4f0bad52-4597-4081-b368-a137ac5eab91',
		token: process.env.CLOUDFLARE_D1_TOKEN ?? ''
	}
});
