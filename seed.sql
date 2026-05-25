-- Seed data for jass-tracker.
-- Edit the round_modes rows to match your house rules before running.

INSERT INTO round_modes (name, multiplicator) VALUES
  ('Eicheln', 1),
  ('Schellen', 1),
  ('Rosen', 1),
  ('Schilten', 1),
  ('Obenabe', 3),
  ('Undenufe', 4),
  ('Slalom uuf', 5),
  ('Slalom ab', 5),
  ('Guschti', 6);

INSERT INTO players (name) VALUES
  ('Player 1'),
  ('Player 2'),
  ('Player 3'),
  ('Player 4');
