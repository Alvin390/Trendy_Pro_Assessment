import { useNavigate } from 'react-router-dom'
import { FileSearch } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto">
          <FileSearch className="w-8 h-8 text-slate-400" />
        </div>
        <div className="space-y-2">
          <p className="text-5xl font-bold text-slate-200">404</p>
          <h2 className="text-lg font-semibold text-slate-800">Page not found</h2>
          <p className="text-sm text-slate-500">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <Button onClick={() => navigate('/')}>
          Back to applications
        </Button>
      </div>
    </div>
  )
}
