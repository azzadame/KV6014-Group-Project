import { BrowserRouter, Routes, Route } from "react-router-dom"

import Home from "@/pages/Home"
import SignUp from "./pages/SignUp"

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sign-up" element={<SignUp />}/>
        <Route path="*" element={<p>Not Found</p>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
