import { drizzle } from 'drizzle-orm/d1';
import { error } from '@sveltejs/kit';
import * as schema from './schema';

export function getDb(platform: App.Platform | undefined) {
	if (!platform?.env?.DB) {
		throw error(500, 'D1 database binding (DB) not available');
	}
	return drizzle(platform.env.DB, { schema });
}

export type DB = ReturnType<typeof getDb>;
