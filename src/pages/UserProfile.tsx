import { Profile } from "@/components/ui/profile"
import Feedback from "@/pages/Feedback"
import { useAuth } from "@/AuthContext"

export default function UserProfile() {
  const { user } = useAuth()

  return (
    <Feedback
      profileId={user?.id ?? "current-user"}
      profileName="Your profile"
      profileContent={<Profile />}
    />
  )
}