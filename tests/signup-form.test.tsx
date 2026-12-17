import { afterEach, beforeEach, describe, vi, it, expect } from "vitest"
import { MemoryRouter } from "react-router-dom"
import { SignupForm } from "../src/components/forms/signup-form"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  signUp: vi.fn(),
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
      signUp: mocks.signUp,
    },
  },
}))

function renderSignupForm() {
  return render(
    <MemoryRouter>
      <SignupForm />
    </MemoryRouter>,
  )
}

async function enterPassword(password: string, differentConfirmPassword: boolean = false) {
  const user = userEvent.setup()
  await user.clear(screen.getByLabelText("Password"))
  await user.clear(screen.getByLabelText("Confirm Password"))
  await user.type(screen.getByLabelText("Password"), password)
  await user.type(
    screen.getByLabelText("Confirm Password"),
    differentConfirmPassword ? password + "1" : password,
  )

  await user.click(screen.getByRole("button", { name: "Create Account" }))
}

async function fillForm() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText("First Name"), "John")
  await user.type(screen.getByLabelText("Last Name"), "Doe")
  await user.type(screen.getByLabelText("Email"), "john.doe@example.com")
}

describe("SignupForm", () => {
  beforeEach(() => {
    mocks.navigate.mockReset()
    mocks.signUp.mockReset()
  })

  it("renders the signup fields and login link", () => {
    renderSignupForm()

    expect(screen.getByText("Create an account")).toBeTruthy()
    expect(screen.getByLabelText("First Name")).toBeTruthy()
    expect(screen.getByLabelText("Last Name")).toBeTruthy()
    expect(screen.getByLabelText("Email")).toBeTruthy()
    expect(screen.getByLabelText("Password")).toBeTruthy()
    expect(screen.getByLabelText("Confirm Password")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Create Account" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Login" }).getAttribute("href")).toBe("/login")
  })

  it("shows validation errors for empty credentials", async () => {
    const user = userEvent.setup()
    renderSignupForm()

    await user.click(screen.getByRole("button", { name: "Create Account" }))

    expect(screen.getByText("First name is required")).toBeTruthy()
    expect(screen.getByText("Last name is required")).toBeTruthy()
    expect(screen.getByText("Invalid email address")).toBeTruthy()
    expect(screen.getByText("Please confirm your password")).toBeTruthy()
  })

  it.each([
    ["123", "Password must be at least 8 characters long"],
    ["abcdefgh", "Password must contain at least one uppercase letter"],
    ["ABCDEFGH", "Password must contain at least one lowercase letter"],
    ["Abcdefgh", "Password must contain at least one number"],
    ["Abcdefg1", "Password must contain at least one special character"],
  ])("shows validation error for password '%s'", async (password, expectedError) => {
    renderSignupForm()

    await fillForm()
    await enterPassword(password)

    expect(screen.getByText(expectedError)).toBeTruthy()
  })

  it("signs up with valid credentials and shows email confirmation message", async () => {
    mocks.signUp.mockResolvedValue({ error: null })
    renderSignupForm()

    await fillForm()
    await enterPassword("Abcdefg1!")

    expect(screen.getByText("Confirm Email")).toBeTruthy()

    await waitFor(() => {
      expect(mocks.signUp).toHaveBeenCalledWith({
        email: "john.doe@example.com",
        password: "Abcdefg1!",
        options: {
          data: {
            first_name: "John",
            last_name: "Doe",
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        },
      })
    })
  })

  it("shows error message when supabase sign up fails", async () => {
    mocks.signUp.mockResolvedValue({ error: { message: "Example error" } })
    renderSignupForm()

    await fillForm()
    await enterPassword("Abcdefg1!")

    expect(screen.getByText("Example error")).toBeTruthy()
  })

  afterEach(cleanup)
})