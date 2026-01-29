"use client"

import React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dumbbell, Sparkles, ArrowRight, User } from "lucide-react"

interface UserRegistrationProps {
  onUserCreated: (userId: string, userName: string) => void
}

export function UserRegistration({ onUserCreated }: UserRegistrationProps) {
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!name.trim()) {
      setError("Por favor ingresa tu nombre")
      return
    }

    if (name.trim().length < 2) {
      setError("El nombre debe tener al menos 2 caracteres")
      return
    }

    setLoading(true)
    setError("")

    const { data, error: dbError } = await supabase
      .from("gym_users")
      .insert({ full_name: name.trim() })
      .select()
      .single()

    if (dbError) {
      setError("Error al crear usuario. Intenta de nuevo.")
      setLoading(false)
      return
    }

    if (data) {
      localStorage.setItem("charlie_gym_user_id", data.id)
      localStorage.setItem("charlie_gym_user_name", data.full_name)
      onUserCreated(data.id, data.full_name)
    }

    setLoading(false)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo Section */}
        <div className="text-center space-y-4">
          <div className="relative mx-auto w-fit">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary/60 shadow-2xl shadow-primary/30">
              <Dumbbell className="h-12 w-12 text-primary-foreground" />
            </div>
            <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-background border-2 border-primary">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
          </div>
          
          <div>
            <h1 className="text-3xl font-bold text-foreground">Charlie Gym</h1>
            <p className="text-muted-foreground mt-1">Tu progreso, tu fuerza</p>
          </div>
        </div>

        {/* Registration Card */}
        <Card className="border-border bg-gradient-to-br from-card to-secondary/20 overflow-hidden">
          <CardContent className="p-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-primary/20">
                <User className="h-7 w-7 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Bienvenido!</h2>
              <p className="text-sm text-muted-foreground">
                Ingresa tu nombre para comenzar a trackear tu progreso
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Nombre completo
                </label>
                <Input
                  type="text"
                  placeholder="Ej: Carlos Rodriguez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 rounded-xl bg-background text-foreground text-base"
                  autoFocus
                />
                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loading || !name.trim()}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-primary to-emerald-500 hover:from-primary/90 hover:to-emerald-500/90 text-primary-foreground font-semibold text-base shadow-lg shadow-primary/25"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                    <span>Creando perfil...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span>Comenzar a Entrenar</span>
                    <ArrowRight className="h-5 w-5" />
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          Tu progreso se guardara automaticamente
        </p>
      </div>
    </div>
  )
}
