import { useMutation } from "@tanstack/react-query"

interface LoginCredentials {
  email: string
  password: string
}

interface LoginResponse {
  access_token: string
  refresh_token: string
}

const loginUser = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  const response = await fetch("/api/auth/login/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    const error = await response.json()
    console.error("Login failed:", error)
    throw new Error(error.error || "Login failed")
  }

  return response.json()
}

export const useLogin = () => {
  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data: any) => {   
      localStorage.setItem("access_token", data.data.access_token)
      localStorage.setItem("refresh_token", data.data.refresh_token)

      window.location.href = "/"
    },
    onError: (error) => {
      console.error("Login error:", error)
    },
  })
}
