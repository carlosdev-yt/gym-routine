"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { UserRegistration } from "@/components/user-registration"
import { Dashboard } from "@/components/dashboard"
import { RoutineView } from "@/components/routine-view"
import { TrainingSession } from "@/components/training-session"
import { Statistics } from "@/components/statistics"
import { Calendar } from "@/components/calendar-view"
import { MobileNav } from "@/components/mobile-nav"
import { Dumbbell, LogOut, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { WorkoutDayWithExercises, TrainingSession as TSession } from "@/lib/types"

type View = "dashboard" | "routine" | "training" | "statistics" | "calendar"

interface GymUser {
  id: string
  full_name: string
}

export default function Home() {
  const [currentView, setCurrentView] = useState<View>("dashboard")
  const [workoutDays, setWorkoutDays] = useState<WorkoutDayWithExercises[]>([])
  const [trainingSessions, setTrainingSessions] = useState<TSession[]>([])
  const [activeSession, setActiveSession] = useState<TSession | null>(null)
  const [selectedWorkoutDay, setSelectedWorkoutDay] = useState<WorkoutDayWithExercises | null>(null)
  const [completedDaysToday, setCompletedDaysToday] = useState<string[]>([])
  const [allDaysCompletedInCycle, setAllDaysCompletedInCycle] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<GymUser | null>(null)
  const [allUsers, setAllUsers] = useState<GymUser[]>([])
  const [checkingUser, setCheckingUser] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    checkExistingUser()
  }, [])

  async function checkExistingUser() {
    setCheckingUser(true)
    
    // Check localStorage for existing user
    const savedUserId = localStorage.getItem("charlie_gym_user_id")
    const savedUserName = localStorage.getItem("charlie_gym_user_name")
    
    if (savedUserId && savedUserName) {
      // Verify user still exists in database
      const { data } = await supabase
        .from("gym_users")
        .select("*")
        .eq("id", savedUserId)
        .single()
      
      if (data) {
        setCurrentUser({ id: data.id, full_name: data.full_name })
        await fetchAllUsers()
        await fetchData(data.id)
      } else {
        // User not found in DB, clear localStorage
        localStorage.removeItem("charlie_gym_user_id")
        localStorage.removeItem("charlie_gym_user_name")
      }
    }
    
    setCheckingUser(false)
  }

  async function fetchAllUsers() {
    const { data } = await supabase
      .from("gym_users")
      .select("*")
      .order("created_at", { ascending: false })
    
    if (data) {
      setAllUsers(data)
    }
  }

  async function handleUserCreated(userId: string, userName: string) {
    setCurrentUser({ id: userId, full_name: userName })
    await fetchAllUsers()
    await fetchData(userId)
  }

  async function switchUser(user: GymUser) {
    localStorage.setItem("charlie_gym_user_id", user.id)
    localStorage.setItem("charlie_gym_user_name", user.full_name)
    setCurrentUser(user)
    setActiveSession(null)
    setSelectedWorkoutDay(null)
    setCurrentView("dashboard")
    await fetchData(user.id)
  }

  async function logout() {
    localStorage.removeItem("charlie_gym_user_id")
    localStorage.removeItem("charlie_gym_user_name")
    setCurrentUser(null)
    setTrainingSessions([])
    setActiveSession(null)
    setSelectedWorkoutDay(null)
    setCompletedDaysToday([])
  }

  async function fetchData(userId: string) {
    setLoading(true)
    
    const { data: daysData } = await supabase
      .from("workout_days")
      .select(`
        *,
        routine_exercises (
          *,
          exercise:exercises (*)
        )
      `)
      .order("day_number")

    if (daysData) {
      const sortedDays = daysData.map(day => ({
        ...day,
        routine_exercises: day.routine_exercises
          .sort((a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index)
      }))
      setWorkoutDays(sortedDays)
    }

    const { data: sessionsData } = await supabase
      .from("training_sessions")
      .select(`
        *,
        workout_day:workout_days (*)
      `)
      .eq("user_id", userId)
      .order("started_at", { ascending: false })

    if (sessionsData) {
      setTrainingSessions(sessionsData)
      
      const active = sessionsData.find(s => !s.ended_at)
      if (active) {
        setActiveSession(active)
        const day = daysData?.find(d => d.id === active.workout_day_id)
        if (day) {
          setSelectedWorkoutDay({
            ...day,
            routine_exercises: day.routine_exercises.sort(
              (a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index
            )
          })
        }
      }

      const today = new Date().toDateString()
      const todayCompletedDays = sessionsData
        .filter(s => s.ended_at && new Date(s.started_at).toDateString() === today)
        .map(s => s.workout_day_id)
      setCompletedDaysToday(todayCompletedDays)

      checkCycleCompletion(sessionsData, daysData || [])
    }

    setLoading(false)
  }

  function checkCycleCompletion(sessions: TSession[], days: WorkoutDayWithExercises[]) {
    const lastCompletedByDay = new Map<string, Date>()
    
    sessions
      .filter(s => s.ended_at)
      .forEach(s => {
        const current = lastCompletedByDay.get(s.workout_day_id)
        const sessionDate = new Date(s.started_at)
        if (!current || sessionDate > current) {
          lastCompletedByDay.set(s.workout_day_id, sessionDate)
        }
      })

    const allDaysIds = days.map(d => d.id)
    const allCompleted = allDaysIds.every(id => lastCompletedByDay.has(id))
    
    if (allCompleted) {
      const cycleCompletionDates = Array.from(lastCompletedByDay.values())
      const today = new Date().toDateString()
      const allCompletedToday = cycleCompletionDates.every(d => d.toDateString() === today)
      setAllDaysCompletedInCycle(allCompletedToday)
    } else {
      setAllDaysCompletedInCycle(false)
    }
  }

  async function startSession(workoutDay: WorkoutDayWithExercises) {
    if (!currentUser) return
    if (completedDaysToday.includes(workoutDay.id)) return

    const { data, error } = await supabase
      .from("training_sessions")
      .insert({
        workout_day_id: workoutDay.id,
        user_id: currentUser.id,
        started_at: new Date().toISOString()
      })
      .select(`
        *,
        workout_day:workout_days (*)
      `)
      .single()

    if (data && !error) {
      setActiveSession(data)
      setSelectedWorkoutDay(workoutDay)
      setCurrentView("training")
    }
  }

  async function endSession() {
    if (!activeSession) return

    await supabase
      .from("training_sessions")
      .update({ ended_at: new Date().toISOString() })
      .eq("id", activeSession.id)

    setCompletedDaysToday(prev => [...prev, activeSession.workout_day_id])
    setActiveSession(null)
    setSelectedWorkoutDay(null)
    setCurrentView("dashboard")
    if (currentUser) {
      fetchData(currentUser.id)
    }
  }

  function isDayLocked(dayId: string): boolean {
    if (activeSession && activeSession.workout_day_id !== dayId) return true
    if (completedDaysToday.includes(dayId)) return true
    return false
  }

  function isDayCompleted(dayId: string): boolean {
    return completedDaysToday.includes(dayId)
  }

  if (checkingUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Dumbbell className="h-6 w-6 text-primary" />
            </div>
          </div>
          <p className="text-muted-foreground animate-pulse">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return <UserRegistration onUserCreated={handleUserCreated} />
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Dumbbell className="h-6 w-6 text-primary" />
            </div>
          </div>
          <p className="text-muted-foreground animate-pulse">Cargando tu rutina...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/60 shadow-lg shadow-primary/25">
              <Dumbbell className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Charlie Gym</h1>
              <p className="text-xs text-muted-foreground">Tu progreso, tu fuerza</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {activeSession && (
              <div className="flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                <span className="text-xs font-medium text-primary">En sesion</span>
              </div>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="rounded-xl bg-transparent gap-1">
                  <span className="text-sm font-medium truncate max-w-[80px]">
                    {currentUser.full_name.split(' ')[0]}
                  </span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="p-2 border-b border-border">
                  <p className="text-sm font-medium text-foreground">{currentUser.full_name}</p>
                  <p className="text-xs text-muted-foreground">Usuario actual</p>
                </div>
                
                {allUsers.length > 1 && (
                  <div className="p-1">
                    <p className="text-xs text-muted-foreground px-2 py-1">Cambiar usuario</p>
                    {allUsers.filter(u => u.id !== currentUser.id).map(user => (
                      <DropdownMenuItem
                        key={user.id}
                        onClick={() => switchUser(user)}
                        className="cursor-pointer"
                      >
                        {user.full_name}
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
                
                <div className="p-1 border-t border-border">
                  <DropdownMenuItem
                    onClick={logout}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Cerrar sesion
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24">
        <div className="mx-auto max-w-lg px-4 py-6">
          {currentView === "dashboard" && (
            <Dashboard 
              workoutDays={workoutDays}
              trainingSessions={trainingSessions}
              onStartSession={startSession}
              isDayLocked={isDayLocked}
              isDayCompleted={isDayCompleted}
              allDaysCompletedInCycle={allDaysCompletedInCycle}
              userName={currentUser.full_name}
            />
          )}
          {currentView === "routine" && (
            <RoutineView workoutDays={workoutDays} />
          )}
          {currentView === "training" && activeSession && selectedWorkoutDay && currentUser && (
            <TrainingSession 
              session={activeSession}
              workoutDay={selectedWorkoutDay}
              onEndSession={endSession}
              userId={currentUser.id}
            />
          )}
          {currentView === "statistics" && currentUser && (
            <Statistics userId={currentUser.id} />
          )}
          {currentView === "calendar" && (
            <Calendar trainingSessions={trainingSessions} />
          )}
        </div>
      </main>

      <MobileNav 
        currentView={currentView}
        onViewChange={setCurrentView}
        hasActiveSession={!!activeSession}
      />
    </div>
  )
}
