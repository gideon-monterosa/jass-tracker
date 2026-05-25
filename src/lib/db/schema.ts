import { sql, type InferSelectModel } from 'drizzle-orm';
import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const playersTable = sqliteTable('players', {
	id: integer().primaryKey({ autoIncrement: true }),
	name: text({ length: 255 }).notNull()
});
export type Player = InferSelectModel<typeof playersTable>;

export const gamesTable = sqliteTable('games', {
	id: integer().primaryKey({ autoIncrement: true }),
	startedAt: integer('started_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
});

export const gamePlayersTable = sqliteTable(
	'game_players',
	{
		gameId: integer('game_id')
			.notNull()
			.references(() => gamesTable.id),
		playerId: integer('player_id')
			.notNull()
			.references(() => playersTable.id),
		team: text('team', { enum: ['team1', 'team2'] }).notNull()
	},
	(t) => [primaryKey({ columns: [t.gameId, t.playerId] })]
);

export const roundModesTable = sqliteTable('round_modes', {
	id: integer().primaryKey({ autoIncrement: true }),
	name: text({ length: 255 }).notNull(),
	multiplicator: integer().notNull()
});

export const roundsTable = sqliteTable(
	'rounds',
	{
		gameId: integer('game_id')
			.notNull()
			.references(() => gamesTable.id),
		roundModeId: integer('round_mode_id')
			.notNull()
			.references(() => roundModesTable.id),
		team: text('team', { enum: ['team1', 'team2'] }).notNull(),
		score: integer(),
		scoreMultiplied: integer('score_multiplied')
	},
	(t) => [primaryKey({ columns: [t.gameId, t.roundModeId, t.team] })]
);
