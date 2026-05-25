import { redirect } from '@sveltejs/kit';
import { getDb } from '$lib/db';
import { gamePlayersTable, gamesTable, type Player } from '$lib/db/schema';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ platform }) => {
	const db = getDb(platform);
	const players: Player[] = await db.query.playersTable.findMany();
	return { players };
};

export const actions = {
	default: async ({ request, platform }) => {
		const db = getDb(platform);
		const formData = await request.formData();

		const team1Ids = [Number(formData.get('team1_0')), Number(formData.get('team1_1'))];
		const team2Ids = [Number(formData.get('team2_0')), Number(formData.get('team2_1'))];

		const [insertedGame] = await db
			.insert(gamesTable)
			.values({})
			.returning({ id: gamesTable.id });

		if (!insertedGame) {
			return { success: false };
		}

		await db.batch([
			db.insert(gamePlayersTable).values({
				gameId: insertedGame.id,
				playerId: team1Ids[0],
				team: 'team1'
			}),
			db.insert(gamePlayersTable).values({
				gameId: insertedGame.id,
				playerId: team1Ids[1],
				team: 'team1'
			}),
			db.insert(gamePlayersTable).values({
				gameId: insertedGame.id,
				playerId: team2Ids[0],
				team: 'team2'
			}),
			db.insert(gamePlayersTable).values({
				gameId: insertedGame.id,
				playerId: team2Ids[1],
				team: 'team2'
			})
		]);

		redirect(303, `/games/${insertedGame.id}`);
	}
} satisfies Actions;
