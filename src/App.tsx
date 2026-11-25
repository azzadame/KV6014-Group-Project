import { BrowserRouter, Routes, Route } from "react-router-dom"

import Home from "@/pages/Home"
import SignUp from "@/pages/SignUp"
import AuthCallback from "@/pages/AuthCallback.tsx"
import Login from "@/pages/Login.tsx"
import UserProfile from "@/pages/UserProfile"
import Opportunities from "@/pages/Opportunities.tsx"
import Opportunity from "@/pages/Opportunity.tsx"
import Feedback from "@/pages/Feedback.tsx"
import Navbar from "@/components/navbar/navbar.tsx"

export function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/sign-up" element={<SignUp />}/>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/researchers/:id" element={<Feedback />} />
        <Route path="/opportunities" element={<Opportunities />} />
        <Route path="/opportunities/:id" element={<Opportunity />} />
        <Route path="*" element={<p>Not Found</p>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
