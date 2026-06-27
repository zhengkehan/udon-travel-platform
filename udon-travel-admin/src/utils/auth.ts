/** localStorage key */
const TOKEN_KEY = 'udon_admin_token'

/** 读取 token */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

/** 存储 token */
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

/** 删除 token */
export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

/** 是否已登录（token 存在即认为已登录） */
export function isLoggedIn(): boolean {
  return !!getToken()
}
