-- Clear existing data
DELETE FROM exercise_logs;
DELETE FROM training_sessions;
DELETE FROM routine_exercises;
DELETE FROM workout_days;
DELETE FROM exercises;

-- Insert exercises
INSERT INTO exercises (name, muscle_group) VALUES
-- Piernas
('Sentadilla', 'Piernas'),
('Maquina de extensiones de rodillas sentada', 'Piernas'),
('Peso muerto rumano', 'Piernas'),
('Curl para femoral acostado o sentado', 'Piernas'),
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

-- LUNES - Pierna
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 8, 12, 1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Sentadilla';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Maquina de extensiones de rodillas sentada';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 8, 12, 3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Peso muerto rumano';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Curl para femoral acostado o sentado';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 4, 10, 15, 5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Lunes' AND e.name = 'Pantorrillas en maquina';

-- MARTES - Pecho, Hombros y Triceps
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Press para pecho en maquina';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Maquina de aperturas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Elevaciones laterales con mancuernas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 2, 10, 12, 4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Press militar con mancuernas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Martes' AND e.name = 'Extensiones para triceps en polea';

-- MIERCOLES - Gluteos
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Hip thrust';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 12, 12, 2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Sentadilla bulgara';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 10, 3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Patadas traseras en polea';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Miercoles' AND e.name = 'Maquina de aductor';

-- JUEVES - Espalda y Biceps
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 12, 1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Jalon al pecho en polea';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Remo bajo en polea';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Face pull';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Curl para biceps con barra';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 2, 10, 15, 5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Jueves' AND e.name = 'Curl martillo con mancuernas';

-- VIERNES - Pierna y Gluteos
INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 8, 12, 1
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Prensa para piernas';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 8, 12, 2
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Hip thrust';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 3
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Extension de pierna sentado';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 8, 12, 4
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Peso muerto rumano';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 3, 10, 15, 5
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Maquina de aductor';

INSERT INTO routine_exercises (workout_day_id, exercise_id, sets, min_reps, max_reps, order_index)
SELECT wd.id, e.id, 4, 10, 15, 6
FROM workout_days wd, exercises e
WHERE wd.day_name = 'Viernes' AND e.name = 'Pantorrillas en maquina';
