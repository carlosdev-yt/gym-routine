-- Create exercises table to store all exercise definitions
CREATE TABLE IF NOT EXISTS exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  muscle_group TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create workout_days table to define the weekly routine
CREATE TABLE IF NOT EXISTS workout_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_name TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  focus TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create routine_exercises table to link exercises to workout days
CREATE TABLE IF NOT EXISTS routine_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_day_id UUID REFERENCES workout_days(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id) ON DELETE CASCADE,
  sets INTEGER NOT NULL,
  min_reps INTEGER NOT NULL,
  max_reps INTEGER NOT NULL,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create training_sessions table to track when user trains
CREATE TABLE IF NOT EXISTS training_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_day_id UUID REFERENCES workout_days(id) ON DELETE CASCADE,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create exercise_logs table to track weight and reps for each exercise
CREATE TABLE IF NOT EXISTS exercise_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_session_id UUID REFERENCES training_sessions(id) ON DELETE CASCADE,
  routine_exercise_id UUID REFERENCES routine_exercises(id) ON DELETE CASCADE,
  set_number INTEGER NOT NULL,
  weight_kg DECIMAL(5,2) NOT NULL,
  reps INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert exercises
INSERT INTO exercises (name, muscle_group) VALUES
-- Piernas
('Sentadilla', 'Piernas'),
('Extensiones de rodillas sentada', 'Piernas'),
('Peso muerto rumano', 'Piernas'),
('Curl femoral acostado/sentado', 'Piernas'),
('Pantorrillas en maquina', 'Pantorrillas'),
('Prensa para piernas', 'Piernas'),
('Extension de pierna sentado', 'Piernas'),
-- Pecho
('Press para pecho en maquina', 'Pecho'),
('Maquina de aperturas', 'Pecho'),
-- Hombros
('Elevaciones laterales con mancuernas', 'Hombros'),
('Press militar con mancuernas', 'Hombros'),
-- Triceps
('Extensiones para triceps en polea', 'Triceps'),
-- Gluteos
('Hip thrust', 'Gluteos'),
('Sentadilla bulgara', 'Gluteos'),
('Patadas traseras en polea', 'Gluteos'),
('Maquina de aductor', 'Gluteos'),
-- Espalda
('Jalon al pecho en polea', 'Espalda'),
('Remo bajo en polea', 'Espalda'),
('Face pull', 'Espalda'),
-- Biceps
('Curl para biceps con barra', 'Biceps'),
('Curl martillo con mancuernas', 'Biceps');

-- Insert workout days
INSERT INTO workout_days (day_name, day_number, focus) VALUES
('Lunes', 1, 'Pierna'),
('Martes', 2, 'Pecho, Hombros y Triceps'),
('Miercoles', 3, 'Gluteos'),
('Jueves', 4, 'Espalda y Biceps'),
('Viernes', 5, 'Pierna y Gluteos');

-- Insert routine exercises for Monday (Pierna)
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  8,
  12,
  1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Sentadilla';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Extensiones de rodillas sentada';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  8,
  12,
  3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Peso muerto rumano';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Curl femoral acostado/sentado';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  4,
  10,
  15,
  5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Pantorrillas en maquina';

-- Insert routine exercises for Tuesday (Pecho, Hombros y Triceps)
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Press para pecho en maquina';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Maquina de aperturas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Elevaciones laterales con mancuernas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  2,
  10,
  12,
  4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Press militar con mancuernas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Extensiones para triceps en polea';

-- Insert routine exercises for Wednesday (Gluteos)
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Hip thrust';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  12,
  12,
  2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Sentadilla bulgara';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  10,
  3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Patadas traseras en polea';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Maquina de aductor';

-- Insert routine exercises for Thursday (Espalda y Biceps)
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  12,
  1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Jalon al pecho en polea';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Remo bajo en polea';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Face pull';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Curl para biceps con barra';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  2,
  10,
  15,
  5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Curl martillo con mancuernas';

-- Insert routine exercises for Friday (Pierna y Gluteos)
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  8,
  12,
  1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Prensa para piernas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  8,
  12,
  2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Hip thrust';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Extension de pierna sentado';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  8,
  12,
  4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Peso muerto rumano';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  3,
  10,
  15,
  5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Maquina de aductor';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT 
  wd.id,
  e.id,
  4,
  10,
  15,
  6
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Pantorrillas en maquina';
