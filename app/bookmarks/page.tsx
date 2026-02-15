import { createClient } from '@/utils/supabase/server'
import BookmarksList from './BookmarksList'
import LogoutButton from './LogoutButton'

export default async function BookmarksPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">My Bookmarks</h1>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              {user?.email}
            </div>
            <LogoutButton />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <BookmarksList userId={user!.id} />
      </main>
    </div>
  )
}
