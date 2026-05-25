CREATE TABLE `game_players` (
	`game_id` integer NOT NULL,
	`player_id` integer NOT NULL,
	`team` text NOT NULL,
	PRIMARY KEY(`game_id`, `player_id`),
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `games` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`started_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `round_modes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text(255) NOT NULL,
	`multiplicator` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `rounds` (
	`game_id` integer NOT NULL,
	`round_mode_id` integer NOT NULL,
	`team` text NOT NULL,
	`score` integer,
	`score_multiplied` integer,
	PRIMARY KEY(`game_id`, `round_mode_id`, `team`),
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`round_mode_id`) REFERENCES `round_modes`(`id`) ON UPDATE no action ON DELETE no action
);
