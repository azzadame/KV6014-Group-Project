import { BrowserRouter, Routes, Route } from "react-router-dom"

import Home from "@/pages/Home"
import SignUp from "@/pages/SignUp"
import AuthCallback from "@/pages/AuthCallback.tsx"
import Login from "@/pages/Login.tsx"

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/sign-up" element={<SignUp />}/>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="*" element={<p>Not Found</p>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
