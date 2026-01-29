export interface Exercise {
  id: string
  name: string
  muscle_group: string
  created_at: string
}

export interface WorkoutDay {
  id: string
  name: string
  day_number: number
  created_at: string
}

export interface RoutineExercise {
  id: string
  workout_day_id: string
  exercise_id: string
  sets: number
  reps: string
  order_index: number
  created_at: string
  exercise?: Exercise
}

export interface TrainingSession {
  id: string
  workout_day_id: string
  started_at: string
  ended_at: string | null
  notes: string | null
  created_at: string
  workout_day?: WorkoutDay
}

export interface ExerciseLog {
  id: string
  training_session_id: string
  routine_exercise_id: string
  set_number: number
  weight_kg: number
  reps_completed: number
  created_at: string
  routine_exercise?: RoutineExercise
}

export interface WorkoutDayWithExercises extends WorkoutDay {
  routine_exercises: (RoutineExercise & { exercise: Exercise })[]
}

export interface ProgressData {
  date: string
  weight: number
}

export interface ExerciseProgress {
  exercise_name: string
  muscle_group: string
  data: ProgressData[]
  initial_weight: number
  current_weight: number
  improvement: number
}
