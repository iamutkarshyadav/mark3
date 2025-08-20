'use client'

import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import PostsList from './PostsList'
import CreatePost from './CreatePost'
import SearchForm from './SearchForm'

interface Props {
  user: User
}

export default function Dashboard({ user }: Props) {
  const [activeTab, setActiveTab] = useState<'feed' | 'search' | 'profile'>('feed')
  const [userProfile, setUserProfile] = useState<any>(null)

  useEffect(() => {
    const fetchUserProfile = async () => {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
      
      setUserProfile(data)
    }

    fetchUserProfile()
  }, [user.id])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    await supabase.auth.signOut()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">SocialConnect</h1>
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Welcome, {userProfile?.username || user.email}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
          
          <nav className="flex gap-6 mt-4">
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-3 py-2 text-sm font-medium ${
                activeTab === 'feed' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Feed
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`px-3 py-2 text-sm font-medium ${
                activeTab === 'search' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Search
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-2 text-sm font-medium ${
                activeTab === 'profile' 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Profile
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'feed' && (
          <div className="space-y-6">
            <CreatePost />
            <PostsList type="feed" />
          </div>
        )}
        
        {activeTab === 'search' && <SearchForm />}
        
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
            {userProfile && (
              <div className="space-y-2">
                <p><strong>Username:</strong> {userProfile.username}</p>
                <p><strong>Email:</strong> {userProfile.email}</p>
                <p><strong>Bio:</strong> {userProfile.bio || 'No bio yet'}</p>
                <p><strong>Role:</strong> {userProfile.role}</p>
                <p><strong>Joined:</strong> {new Date(userProfile.created_at).toLocaleDateString()}</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
