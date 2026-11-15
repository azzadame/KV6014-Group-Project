import { Profile } from "@/components/ui/profile"

export default function UserProfile() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Profile />
      </div>
    </main>
  )
}