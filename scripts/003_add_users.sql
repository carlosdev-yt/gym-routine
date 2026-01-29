-- Create gym_users table (simple users with just name)
CREATE TABLE IF NOT EXISTS gym_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add user_id to training_sessions
ALTER TABLE training_sessions 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES gym_users(id) ON DELETE CASCADE;

-- Add user_id to exercise_logs
ALTER TABLE exercise_logs 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES gym_users(id) ON DELETE CASCADE;

-- Create user_exercise_weights table to store last used weight per user per exercise
CREATE TABLE IF NOT EXISTS user_exercise_weights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES gym_users(id) ON DELETE CASCADE,
  routine_exercise_id UUID NOT NULL REFERENCES routine_exercises(id) ON DELETE CASCADE,
  weight_kg DECIMAL(5,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, routine_exercise_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_exercise_weights_user ON user_exercise_weights(user_id);
CREATE INDEX IF NOT EXISTS idx_training_sessions_user ON training_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_exercise_logs_user ON exercise_logs(user_id);
