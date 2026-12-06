import { useEffect, useState, type SubmitEvent } from "react"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire.tsx"
import { RoleOnboardingForm } from "@/components/forms/role-onboarding-form.tsx"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"
import { useAuth } from "@/AuthContext.tsx"
import { supabase } from "@/lib/supabaseClient.ts"
import { useLocation, useNavigate } from "react-router-dom"

type Role = "researcher" | "volunteer"

const onboardingQuestionnaireItems = [
  {
    name: "role",
    title: "What will you be using the platform for?",
    description: "Select the options that best describe your use case.",
    required: true,
    multiple: true,
    choices: [
      {
        label: "Conducting Research",
        value: "researcher",
        description:
          "I am looking to find volunteers to participate in my research studies.",
      },
      {
        label: "Participating in Research",
        value: "volunteer",
        description:
          "I am looking to participate in research studies as a volunteer.",
      },
    ],
  },
]

export default function Onboarding() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [roles, setRoles] = useState<Role[]>([])
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0)

  const referrer = location.state?.from || "/"

  useEffect(() => {
    if (roles.length === 0 || currentRoleIndex < roles.length) return

    const timeout = window.setTimeout(() => {
      navigate(referrer, { replace: true })
    }, 5000)

    return () => window.clearTimeout(timeout)
  }, [currentRoleIndex, navigate, referrer, roles.length])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const selectedRoles = formData.getAll("role")
    setRoles(
      selectedRoles.filter(
        (role): role is Role => role === "researcher" || role === "volunteer"
      )
    )
    setCurrentRoleIndex(0)
  }

  async function handleRoleComplete() {
    if (currentRoleIndex === roles.length - 1) {
      if (!user) {
        throw new Error("You must be signed in to complete onboarding.")
      }

      const { error } = await supabase
        .from("profiles")
        .update({ onboarding_completed: true })
        .eq("id", user.id)
        .select("id")
        .single()

      if (error) throw error
    }

    setCurrentRoleIndex((index) => index + 1)
  }

  if (roles.length === 0) {
    const question = onboardingQuestionnaireItems[0]
    return (
      <div className="flex min-h-screen w-full items-center justify-center p-4">
        <Questionnaire
          items={onboardingQuestionnaireItems}
          defaultItem="role"
          onSubmit={handleSubmit}
          shortcuts="letters"
          className="mx-auto max-w-4xl"
        >
          <Card className="w-full">
            <QuestionnaireItem
              name={question.name}
              multiple={question.multiple}
              required={question.required}
            >
              <CardHeader>
                <QuestionnaireTitle>{question.title}</QuestionnaireTitle>
                <QuestionnaireDescription>
                  {question.description}
                </QuestionnaireDescription>
              </CardHeader>
              <CardContent>
                <QuestionnaireChoices>
                  {question.choices.map((choice) => (
                    <QuestionnaireChoice
                      value={choice.value}
                      key={choice.value}
                    >
                      <span className="font-medium">{choice.label}</span>
                      <span className="text-muted-foreground">
                        {choice.description}
                      </span>
                    </QuestionnaireChoice>
                  ))}
                </QuestionnaireChoices>
                <QuestionnaireError />
              </CardContent>
            </QuestionnaireItem>
            <CardFooter>
              <QuestionnaireActions>
                <QuestionnaireSubmit>Continue</QuestionnaireSubmit>
              </QuestionnaireActions>
            </CardFooter>
          </Card>
        </Questionnaire>
      </div>
    )
  }

  if (currentRoleIndex >= roles.length) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center p-4">
        <Card className="mx-auto w-full max-w-4xl">
          <CardHeader>
            <CardTitle>Onboarding Complete</CardTitle>
            <CardDescription>
              You will be redirected to the page you were trying to access in 5 seconds.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <RoleOnboardingForm
        key={roles[currentRoleIndex]}
        role={roles[currentRoleIndex]}
        onComplete={handleRoleComplete}
      />
    </div>
  )
}
