import { BrowserRouter, Route, Routes } from "react-router-dom"

import Home from "@/pages/Home"
import SignUp from "@/pages/SignUp"
import AuthCallback from "@/pages/AuthCallback.tsx"
import Login from "@/pages/Login.tsx"
import UserProfile from "@/pages/UserProfile"
import Opportunities from "@/pages/Opportunities.tsx"
import Opportunity from "@/pages/Opportunity.tsx"
import Feedback from "@/pages/Feedback.tsx"
import Navbar from "@/components/navbar/navbar.tsx"
import Application from "@/pages/Applicaition.tsx"
import { OnboardingGuard } from "@/components/onboarding-guard.tsx"
import Onboarding from "@/pages/Onboarding.tsx"
import CreateOpportunity from "@/pages/CreateOpportunity.tsx"
import Applications from "@/pages/Applications.tsx"
import CurrentStudies from "@/pages/CurrentStudies.tsx"
import ProtectedRoute from "@/components/protected-route.tsx"

export function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route element={<OnboardingGuard />}>
          <Route path="/" element={<Home />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/current-studies" element={<CurrentStudies />} />
          <Route path="/researchers/:id" element={<Feedback />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/opportunities/create" element={<CreateOpportunity />} />
          <Route path="/opportunities/:id" element={<Opportunity />} />
          <Route
            path="/opportunities/:id/apply"
            element={
              <ProtectedRoute>
                <Application />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<p>Not Found</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
