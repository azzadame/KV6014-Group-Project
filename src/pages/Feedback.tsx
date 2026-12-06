import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import { Star, UserRound } from "lucide-react"
import { useAuth } from "@/AuthContext"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type ProfileData = {
  name: string
  bio: string
}

type ProfileFeedback = {
  id: string
  profileId: string
  author: string
  rating: number
  comment: string
  date: string
}

const demoProfiles: Record<string, ProfileData> = {
  "amara-okafor": {
    name: "Amara Okafor",
    bio: "Researcher focused on community health and accessible healthcare.",
  },
  "daniel-mercer": {
    name: "Daniel Mercer",
    bio: "Environmental researcher working on sustainable urban futures.",
  },
}

const initialFeedback: ProfileFeedback[] = [
  {
    id: "amara-review-1",
    profileId: "amara-okafor",
    author: "Sophie Bennett",
    rating: 5,
    comment:
      "A thoughtful and supportive collaborator. I really valued working together.",
    date: "October 14, 2026",
  },
  {
    id: "amara-review-2",
    profileId: "amara-okafor",
    author: "Jamie Chen",
    rating: 4,
    comment: "Communicates clearly and brings a lot of care to the research.",
    date: "September 28, 2026",
  },
  {
    id: "daniel-review-1",
    profileId: "daniel-mercer",
    author: "Alex Morgan",
    rating: 4,
    comment: "Great to work with and always well prepared.",
    date: "October 3, 2026",
  },
  {
    id: "daniel-review-2",
    profileId: "daniel-mercer",
    author: "Taylor Reed",
    rating: 5,
    comment: "An excellent teammate who makes collaboration easy.",
    date: "August 19, 2026",
  },
]

function getSeedFeedback(profileId: string) {
  const seeded = initialFeedback.filter((item) => item.profileId === profileId)
  if (seeded.length > 0) return seeded

  return [
    {
      id: `${profileId}-review-1`,
      profileId,
      author: "Sophie Bennett",
      rating: 5,
      comment:
        "A thoughtful and supportive collaborator. I really valued working together.",
      date: "October 14, 2026",
    },
    {
      id: `${profileId}-review-2`,
      profileId,
      author: "Jamie Chen",
      rating: 4,
      comment: "Communicates clearly and brings a lot of care to the research.",
      date: "September 28, 2026",
    },
  ]
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.min(1, Math.max(0, rating - index))
        return (
          <span className="relative inline-flex" key={index} aria-hidden="true">
            <Star className="size-4 text-muted-foreground/40" />
            <span
              className="absolute inset-y-0 left-0 overflow-hidden text-amber-500"
              style={{ width: `${fill * 100}%` }}
            >
              <Star className="size-4 max-w-none fill-current" />
            </span>
          </span>
        )
      })}
    </span>
  )
}

type FeedbackProps = {
  profileId?: string
  profileName?: string
  profileContent?: ReactNode
}

export default function Feedback({
  profileId,
  profileName,
  profileContent,
}: FeedbackProps) {
  const { id: routeId = "" } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const [newFeedback, setNewFeedback] = useState<ProfileFeedback[]>([])
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [formError, setFormError] = useState("")
  const [activeTab, setActiveTab] = useState<"profile" | "feedback">("profile")

  const passedName = location.state?.profileName as string | undefined
  const targetId = profileId ?? routeId
  const profile = demoProfiles[targetId] ?? {
    name: passedName || profileName || "Researcher",
    bio: "Researcher profile",
  }
  const profileFeedback = [
    ...getSeedFeedback(targetId),
    ...newFeedback.filter((item) => item.profileId === targetId),
  ]
  const averageRating =
    profileFeedback.length > 0
      ? profileFeedback.reduce((sum, item) => sum + item.rating, 0) /
        profileFeedback.length
      : 0
  const isOwnProfile = user
    ? Boolean(profileContent) || user.id === targetId
    : false

  function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedComment = comment.trim()

    if (rating < 1 || rating > 5) {
      setFormError("Choose a rating from 1 to 5 stars.")
      return
    }
    if (!trimmedComment) {
      setFormError("Write a comment before submitting.")
      return
    }

    setNewFeedback((current) => [
      {
        id: crypto.randomUUID(),
        profileId: targetId,
        author: user?.email?.split("@")[0] || "You",
        rating,
        comment: trimmedComment,
        date: new Date().toLocaleDateString(undefined, {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      },
      ...current,
    ])
    setRating(0)
    setComment("")
    setFormError("")
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div
        aria-label="Profile sections"
        className="flex gap-2 border-b"
        role="tablist"
      >
        <button
          aria-controls="profile-panel"
          aria-selected={activeTab === "profile"}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${
            activeTab === "profile"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          id="profile-tab"
          onClick={() => setActiveTab("profile")}
          role="tab"
          type="button"
        >
          Profile
        </button>
        <button
          aria-controls="feedback-panel"
          aria-selected={activeTab === "feedback"}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${
            activeTab === "feedback"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          id="feedback-tab"
          onClick={() => setActiveTab("feedback")}
          role="tab"
          type="button"
        >
          Comments &amp; ratings
        </button>
      </div>

      {activeTab === "profile" ? (
        <section
          aria-labelledby="profile-tab"
          className="space-y-4"
          id="profile-panel"
          role="tabpanel"
        >
          {profileContent ?? (
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex size-16 shrink-0 items-center justify-center rounded-full bg-secondary text-xl font-semibold text-secondary-foreground"
                >
                  {profile.name
                    .split(/\s+/)
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase() || <UserRound className="size-7" />}
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-xl">{profile.name}</CardTitle>
                  <CardDescription className="mt-1">
                    {profile.bio}
                  </CardDescription>
                </div>
              </CardHeader>
            </Card>
          )}
          <Card>
            <CardContent className="flex flex-row flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-medium">Average rating</h2>
                <p className="text-sm text-muted-foreground">
                  Based on {profileFeedback.length}{" "}
                  {profileFeedback.length === 1 ? "review" : "reviews"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <RatingStars rating={averageRating} />
                <span className="font-semibold">
                  {averageRating.toFixed(1)} / 5
                </span>
              </div>
            </CardContent>
          </Card>
        </section>
      ) : (
        <section
          aria-labelledby="feedback-heading"
          className="space-y-4"
          id="feedback-panel"
          role="tabpanel"
        >
          <div>
            <h2 id="feedback-heading" className="text-2xl font-semibold">
              Comments &amp; ratings
            </h2>
            <p className="text-sm text-muted-foreground">
              Feedback from Companies that have worked with you.
            </p>
          </div>

          {user && !isOwnProfile ? (
            <Card>
              <CardHeader>
                <CardTitle>Leave feedback</CardTitle>
                <CardDescription>
                  Share a rating and comment about your experience.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={submitFeedback}>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium">
                      Your rating
                    </legend>
                    <div
                      className="flex items-center gap-1"
                      role="group"
                      aria-label="Choose a rating out of 5"
                    >
                      {Array.from({ length: 5 }, (_, index) => {
                        const value = index + 1
                        return (
                          <button
                            aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                            aria-pressed={rating === value}
                            className="rounded-sm text-amber-500 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            key={value}
                            onClick={() => setRating(value)}
                            type="button"
                          >
                            <Star
                              className={`size-7 ${value <= rating ? "fill-current" : ""}`}
                            />
                          </button>
                        )
                      })}
                      <span className="ml-2 text-sm text-muted-foreground">
                        {rating ? `${rating} out of 5` : "Select 1–5 stars"}
                      </span>
                    </div>
                  </fieldset>
                  <label className="block space-y-2 text-sm font-medium">
                    Comment
                    <textarea
                      className="min-h-24 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm font-normal shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      maxLength={1000}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="How was your experience working together?"
                      value={comment}
                    />
                  </label>
                  {formError && (
                    <p className="text-sm text-destructive" role="alert">
                      {formError}
                    </p>
                  )}
                  <Button type="submit">Post feedback</Button>
                </form>
              </CardContent>
            </Card>
          ) : isOwnProfile ? (
            <p className="rounded-lg border p-4 text-sm text-muted-foreground">
              You can’t leave feedback on your own profile.
            </p>
          ) : (
            <p className="rounded-lg border p-4 text-sm text-muted-foreground">
              <Link className="underline underline-offset-4" to="/login">
                Log in
              </Link>{" "}
              to leave feedback.
            </p>
          )}

          <div className="space-y-3">
            {profileFeedback.length ? (
              profileFeedback.map((item) => (
                <Card key={item.id}>
                  <CardHeader className="gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle>{item.author}</CardTitle>
                      <time className="text-sm text-muted-foreground">
                        {item.date}
                      </time>
                    </div>
                    <div className="flex items-center gap-2">
                      <RatingStars rating={item.rating} />
                      <span className="text-sm">{item.rating} out of 5</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap">{item.comment}</p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="rounded-lg border p-4 text-sm text-muted-foreground">
                No feedback yet.
              </p>
            )}
          </div>
        </section>
      )}
    </main>
  )
}
