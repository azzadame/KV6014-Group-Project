import { useAuth } from "@/AuthContext.tsx"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"

export default function AuthCallback() {
  const { session, loading } = useAuth()
  const [error] = useState<string | null>(() =>
    new URLSearchParams(window.location.hash.slice(1)).get("error_description")
  )
  const navigate = useNavigate()

  useEffect(() => {
    if (session) {
      navigate("/", { replace: true })
    }
  }, [session, navigate])

  if (loading) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <Card>
            <CardHeader>
              <CardTitle>Loading...</CardTitle>
              <CardDescription>Please wait while we confirm your email.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <Card>
            <CardHeader>
              <CardTitle>Email Confirmation Error</CardTitle>
              <CardDescription>
                {error ||
                  "An unknown error occurred during email confirmation."}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    )
  }
}