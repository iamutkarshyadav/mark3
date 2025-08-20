'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'
import AuthForm from '@/components/AuthForm'
import Dashboard from '@/components/Dashboard'

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [supabaseConfigured, setSupabaseConfigured] = useState(false)

  useEffect(() => {
    // Check if Supabase is properly configured
    const isConfigured = process.env.NEXT_PUBLIC_SUPABASE_URL &&
                        process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co'

    setSupabaseConfigured(!!isConfigured)

    if (!isConfigured) {
      setLoading(false)
      return
    }

    // Check if user is logged in
    const getUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser()
        console.log('Current user:', user)
        if (error) {
          console.error('Auth error:', error)
        }
        setUser(user)
      } catch (error) {
        console.error('Auth error:', error)
      } finally {
        setLoading(false)
      }
    }

    getUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading authentication...</div>
      </div>
    )
  }

  if (!supabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md bg-white rounded-lg shadow-lg p-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">SocialConnect</h1>
          <div className="text-gray-600 space-y-4">
            <p>Welcome to SocialConnect! To get started, you need to:</p>
            <ol className="text-left space-y-2">
              <li>1. Connect to Supabase</li>
              <li>2. Set up your database</li>
              <li>3. Configure environment variables</li>
            </ol>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Next Step:</strong> Connect to Supabase and configure your database to enable authentication and data storage.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {user ? <Dashboard user={user} /> : <AuthForm />}
    </main>
  )
}
