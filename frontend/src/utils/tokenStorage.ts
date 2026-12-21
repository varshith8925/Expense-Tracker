const ACCESS_TOKEN_KEY = 'settleup_access_token'

export const tokenStorage = {
  get: () =>
    localStorage.getItem(ACCESS_TOKEN_KEY) ??
    sessionStorage.getItem(ACCESS_TOKEN_KEY),
  set: (token: string, persistent = true) => {
    if (persistent) {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY)
      localStorage.setItem(ACCESS_TOKEN_KEY, token)
    } else {
      localStorage.removeItem(ACCESS_TOKEN_KEY)
      sessionStorage.setItem(ACCESS_TOKEN_KEY, token)
    }
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  },
}
