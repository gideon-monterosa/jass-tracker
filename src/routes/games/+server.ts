import { json, type RequestHandler } from '@sveltejs/kit';
import { getDb } from '$lib/db';
import { saveOrUpdateScore } from '$lib/db/rounds';

export const POST: RequestHandler = async ({ request, platform }) => {
	try {
		const db = getDb(platform);
		const data = await request.json();
		const { gameId, roundModeId, team, score, scoreMultiplied } = data;

		await saveOrUpdateScore(db, {
			gameId: Number(gameId),
			roundModeId: Number(roundModeId),
			team,
			score: Number(score),
			scoreMultiplied: Number(scoreMultiplied)
		});

		return json({ success: true });
	} catch (err) {
		const message = err instanceof Error ? err.message : 'Unknown error';
		return json({ success: false, error: message }, { status: 500 });
	}
};
