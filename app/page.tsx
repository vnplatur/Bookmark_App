import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import LoginButton from './LoginButton'

export default async function Home() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/bookmarks')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Smart Bookmarks
          </h1>
          <p className="text-gray-600">
            Save and organize your favorite links
          </p>
        </div>
        
        <div className="space-y-4">
          <LoginButton />
          
          <div className="text-center text-sm text-gray-500 mt-6">
            Sign in with Google to get started
          </div>
        </div>
      </div>
    </main>
  )
}
