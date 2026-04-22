declare module '#auth-utils' {
  interface User {
    id:         number
    nik:        string
    nama:       string
    role:       string
    departemen: string
    posisi:     string
  }

  interface UserSession {
    user: User
  }
}

export {}
