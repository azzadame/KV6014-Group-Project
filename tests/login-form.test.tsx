import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"

import { LoginForm } from "../src/components/forms/login-form"

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  signInWithPassword: vi.fn(),
}))

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>()
  return {
    ...actual,
    useNavigate: () => mocks.navigate
  }
})

vi.mock("@/lib/supabaseClient.ts", () => ({
  supabase: {
    auth: {
      signInWithPassword: mocks.signInWithPassword,
    },
  },
}))

function renderLoginForm() {
  return render(
    <MemoryRouter>
      <LoginForm />
    </MemoryRouter>,
  )
}

describe("LoginForm", () => {
  beforeEach(() => {
    mocks.navigate.mockReset()
    mocks.signInWithPassword.mockReset()
  })

  afterEach(cleanup)

  it("renders the login fields and sign-up link", () => {
    renderLoginForm()

    expect(screen.getByText("Login to your account")).toBeTruthy()
    expect(screen.getByLabelText("Email")).toBeTruthy()
    expect(screen.getByLabelText("Password")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Login" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Sign up" }).getAttribute("href")).toBe("/sign-up")
  })

  it("shows validation errors for empty credentials", async () => {
    const user = userEvent.setup()
    renderLoginForm()

    await user.click(screen.getByRole("button", { name: "Login" }))

    expect(await screen.findByText("Invalid email address")).toBeTruthy()
    expect(screen.getByText("Password is required")).toBeTruthy()
    expect(mocks.signInWithPassword).not.toHaveBeenCalled()
  })

  it("signs in with valid credentials and navigates home", async () => {
    const user = userEvent.setup()
    mocks.signInWithPassword.mockResolvedValue({ error: null })
    renderLoginForm()

    await user.type(screen.getByLabelText("Email"), "user@example.com")
    await user.type(screen.getByLabelText("Password"), "password123")
    await user.click(screen.getByRole("button", { name: "Login" }))

    await waitFor(() => {
      expect(mocks.signInWithPassword).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "password123",
      })
      expect(mocks.navigate).toHaveBeenCalledWith("/")
    })
  })

  it("shows the authentication error returned by Supabase", async () => {
    const user = userEvent.setup()
    mocks.signInWithPassword.mockResolvedValue({
      error: { message: "Invalid login credentials" },
    })
    renderLoginForm()

    await user.type(screen.getByLabelText("Email"), "user@example.com")
    await user.type(screen.getByLabelText("Password"), "wrong-password")
    await user.click(screen.getByRole("button", { name: "Login" }))

    expect((await screen.findByRole("alert")).textContent).toBe("Invalid login credentials")
    expect(mocks.navigate).not.toHaveBeenCalled()
  })
})
