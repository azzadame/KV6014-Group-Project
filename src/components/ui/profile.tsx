import { useEffect, useState } from "react"
import { CalendarDays, Mail, UserRound } from "lucide-react"
import { useAuth } from "@/AuthContext"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabaseClient"

type ProfileProps = {
  className?: string
}

export function Profile({ className }: ProfileProps) {
  const { user } = useAuth()
  const [fullName, setFullName] = useState<string>("")
  const [savedBio, setSavedBio] = useState("")
  const [bio, setBio] = useState("")
  const [isEditingBio, setIsEditingBio] = useState(false)
  const [isSavingBio, setIsSavingBio] = useState(false)
  const [bioError, setBioError] = useState<string>()

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        const { data } = await supabase
          .from("profiles")
          .select("first_name, last_name, bio")
          .eq("id", user.id)
          .single()
        if (data) {
          setFullName(
            [data.first_name, data.last_name].filter(Boolean).join(" "),
          )
          setSavedBio(data.bio?.trim() ?? "")
        }
      }
      fetchProfile().catch(console.error)
    }
  }, [user])

  useEffect(() => {
    setBio(savedBio)
  }, [savedBio])

  if (!user) {
    return (
      <Card className={className}>
        <CardHeader className="flex flex-col gap-2 items-center text-center">
          <div
            aria-hidden="true"
            className="flex size-20 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-secondary-foreground"
          >
            <UserRound className="size-8" />
          </div>
          <CardTitle className="text-xl">Your profile</CardTitle>
          <CardDescription>Account profile</CardDescription>
        </CardHeader>
        <CardContent className="gap-4">
          <p className="text-sm text-muted-foreground">
            You are not logged in. Please log in to view your profile.
          </p>
        </CardContent>
      </Card>
    )
  }

  const name = fullName || user.email || "User"
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  const joinedDate = new Date(user.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  async function saveBio() {
    if (!user) return
    setIsSavingBio(true)
    setBioError(undefined)

    try {
      const updatedBio = bio.trim()
      const { data, error } = await supabase
        .from("profiles")
        .update({ bio: updatedBio })
        .eq("id", user.id)
        .select("bio")

      if (error) {
        setBioError(error.message)
        return
      }

      if (!data || data.length === 0) {
        setBioError("Could not save: no profile row found for this user.")
        return
      }

      setSavedBio(updatedBio)
      setBio(updatedBio)
      setIsEditingBio(false)
    } catch (error) {
      setBioError(
        error instanceof Error ? error.message : "Unable to save your bio.",
      )
    } finally {
      setIsSavingBio(false)
    }
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-col gap-2 items-center text-center">
        <div
          aria-hidden="true"
          className="flex size-20 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-secondary-foreground"
        >
          {initials || <UserRound className="size-8" />}
        </div>
        <CardTitle className="text-xl">{name}</CardTitle>
        <CardDescription>Account profile</CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        {user.email && (
          <div className="flex items-center gap-3">
            <Mail
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="truncate">{user.email}</p>
            </div>
          </div>
        )}
        <div className="flex items-center gap-3">
          <CalendarDays
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
          <div>
            <p className="text-xs text-muted-foreground">Member since</p>
            <p>{joinedDate}</p>
          </div>
        </div>
        <section className="space-y-2 border-t pt-4" aria-labelledby="profile-bio">
          <div className="flex items-center justify-between gap-2">
            <h3 id="profile-bio" className="text-sm font-medium">
              Bio
            </h3>
            {!isEditingBio && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setBio(savedBio)
                  setBioError(undefined)
                  setIsEditingBio(true)
                }}
              >
                {savedBio ? "Edit bio" : "Add bio"}
              </Button>
            )}
          </div>
          {isEditingBio ? (
            <div className="space-y-2">
              <textarea
                aria-label="Bio"
                className="min-h-24 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
              />
              {bioError && (
                <p className="text-sm text-destructive" role="alert">
                  {bioError}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={saveBio}
                  disabled={isSavingBio}
                >
                  {isSavingBio ? "Saving..." : "Save bio"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setBio(savedBio)
                    setBioError(undefined)
                    setIsEditingBio(false)
                  }}
                  disabled={isSavingBio}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {savedBio || "No bio added yet."}
            </p>
          )}
        </section>
      </CardContent>
    </Card>
  )
}