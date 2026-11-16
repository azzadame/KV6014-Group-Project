import { SignupForm } from "@/components/forms/signup-form.tsx";
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/AuthContext.tsx"
import { useEffect } from "react"

export default function SignUp() {
  const navigate = useNavigate()
  const { session } = useAuth()

  useEffect(() => {
    if (session) {
      navigate("/", { replace: true })
    }
  }, [session, navigate])

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <SignupForm />
      </div>
    </div>
  )
}