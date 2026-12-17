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
  profileId?: string
  fallbackName?: string
  readOnly?: boolean
}

export function Profile({
  className,
  profileId,
  fallbackName,
  readOnly = false,
}: ProfileProps) {
  const { user } = useAuth()
  const [fullName, setFullName] = useState<string>("")
  const [joinedAt, setJoinedAt] = useState<string | null>(null)
  const [savedBio, setSavedBio] = useState("")
  const [bio, setBio] = useState("")
  const [isEditingBio, setIsEditingBio] = useState(false)
  const [isSavingBio, setIsSavingBio] = useState(false)
  const [bioError, setBioError] = useState<string>()
  const [profileError, setProfileError] = useState<string>()
  const [isLoadingProfile, setIsLoadingProfile] = useState(Boolean(profileId))

  useEffect(() => {
    const targetProfileId = profileId ?? user?.id
    if (!targetProfileId) return

    let active = true

    const fetchProfile = async () => {
      setIsLoadingProfile(true)
      setProfileError(undefined)
      setFullName("")
      setJoinedAt(null)
      setSavedBio("")
      setBio("")

      try {
        if (profileId) {
          const { data: profileData, error: profileQueryError } = await supabase
            .from("profiles")
            .select("first_name, last_name, bio, created_at")
            .eq("id", profileId)
            .maybeSingle()

          if (!active) return
          if (profileQueryError) throw profileQueryError
          if (!profileData) {
            setProfileError("Profile not found.")
            return
          }

          const { data: researcherData, error: researcherQueryError } =
            await supabase
              .from("researchers")
              .select("bio")
              .eq("profile_id", profileId)
              .maybeSingle()

          if (!active) return
          if (researcherQueryError) {
          console.error("Failed to load profile", researcherQueryError)
          setProfileError(researcherQueryError.message)
          return
         }
    

          setFullName(
            [profileData.first_name, profileData.last_name]
              .filter(Boolean)
              .join(" ")
          )
          setJoinedAt(profileData.created_at)
          const profileBio =
            researcherData?.bio?.trim() || profileData.bio?.trim() || ""
          setSavedBio(profileBio)
          setBio(profileBio)
          return
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("first_name, last_name, bio, created_at")
          .eq("id", targetProfileId)
          .single()

        if (!active) return
        if (error) throw error
        if (active && data) {
          setFullName(
            [data.first_name, data.last_name].filter(Boolean).join(" ")
          )
          setJoinedAt(data.created_at)
          const profileBio = data.bio?.trim() ?? ""
          setSavedBio(profileBio)
          setBio(profileBio)
        }
      } catch (error) {
        if (active) {
          setProfileError(
            error instanceof Error ? error.message : "Unable to load profile."
          )
        }
      } finally {
        if (active) setIsLoadingProfile(false)
      }
    }

    fetchProfile().catch((error) => {
      console.error("Error loading profile", error)
      if (active) {
        setProfileError("Unable to load profile.")
        setIsLoadingProfile(false)
      }
    })
    return () => {
      active = false
    }
  }, [profileId, user?.id])

  if (!user && !profileId) {
    return (
      <Card className={className}>
        <CardHeader className="flex flex-col items-center gap-2 text-center">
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

  const name =
    fullName ||
    fallbackName ||
    (readOnly ? "Researcher" : user?.email || "User")
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  const joinedDateValue = joinedAt ?? user?.created_at
  const joinedDate = joinedDateValue
    ? new Date(joinedDateValue).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null

  async function saveBio() {
    if (!user || readOnly) return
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
        error instanceof Error ? error.message : "Unable to save your bio."
      )
    } finally {
      setIsSavingBio(false)
    }
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-col items-center gap-2 text-center">
        <div
          aria-hidden="true"
          className="flex size-20 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-secondary-foreground"
        >
          {initials || <UserRound className="size-8" />}
        </div>
        <CardTitle className="text-xl">{name}</CardTitle>
        {!readOnly && <CardDescription>Account profile</CardDescription>}
      </CardHeader>
      <CardContent className="gap-4">
        {!readOnly && user?.email && (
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
            <p>{joinedDate ?? "—"}</p>
          </div>
        </div>
        <section
          className="space-y-2 border-t pt-4"
          aria-labelledby="profile-bio"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 id="profile-bio" className="text-sm font-medium">
              Bio
            </h3>
            {!readOnly && !isEditingBio && (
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
          {profileError && (
            <p className="text-sm text-destructive" role="alert">
              Unable to load profile: {profileError}
            </p>
          )}
          {isLoadingProfile ? (
            <p className="text-sm text-muted-foreground">Loading profile...</p>
          ) : isEditingBio ? (
            <div className="space-y-2">
              <textarea
                aria-label="Bio"
                className="min-h-24 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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
            <p className="text-sm whitespace-pre-wrap text-muted-foreground">
              {savedBio || "No bio added yet."}
            </p>
          )}
        </section>
      </CardContent>
    </Card>
  )
}
