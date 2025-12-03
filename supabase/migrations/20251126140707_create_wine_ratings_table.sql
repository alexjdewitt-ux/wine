/*
  # Wine Rating Poll System

  1. New Tables
    - `wine_ratings`
      - `id` (uuid, primary key) - Unique identifier for each rating
      - `user_id` (text) - Anonymous user identifier (generated client-side)
      - `wine_number` (integer) - Wine identifier (1-6)
      - `rating` (numeric) - Rating score (0-10 in 0.1 increments)
      - `session_id` (text) - Session identifier for grouping ratings
      - `created_at` (timestamptz) - Timestamp of rating submission

  2. Security
    - Enable RLS on `wine_ratings` table
    - Add policy for anyone to insert ratings
    - Add policy for anyone to read ratings
    - Add policy for anyone to delete ratings (for reset functionality)

  3. Indexes
    - Add index on session_id for efficient querying
    - Add index on wine_number for aggregation queries
*/

CREATE TABLE IF NOT EXISTS wine_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  wine_number integer NOT NULL CHECK (wine_number >= 1 AND wine_number <= 6),
  rating numeric NOT NULL CHECK (rating >= 0 AND rating <= 10),
  session_id text NOT NULL DEFAULT 'default',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE wine_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert ratings"
  ON wine_ratings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view ratings"
  ON wine_ratings
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can delete ratings"
  ON wine_ratings
  FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_wine_ratings_session ON wine_ratings(session_id);
CREATE INDEX IF NOT EXISTS idx_wine_ratings_wine_number ON wine_ratings(wine_number);
CREATE INDEX IF NOT EXISTS idx_wine_ratings_user_session ON wine_ratings(user_id, session_id);