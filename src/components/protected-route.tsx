import { useAuth } from "@/AuthContext.tsx"
import { type ReactNode, useEffect } from "react"
import { useNavigate } from "react-router-dom"

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!session) {
      navigate("/login", { replace: true })
    }
  }, [session, navigate])

  return (
    children
  )
}