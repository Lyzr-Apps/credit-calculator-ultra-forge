export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <div className="text-center p-8">
        <h2 className="text-3xl font-bold text-white mb-4">404 - Page Not Found</h2>
        <p className="text-gray-400 mb-6">The page you're looking for doesn't exist</p>
        <a href="/" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Go home
        </a>
      </div>
    </div>
  )
}
