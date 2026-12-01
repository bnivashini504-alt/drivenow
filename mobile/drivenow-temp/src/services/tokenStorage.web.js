
const TOKEN_KEY = "drivenow_token";

export async function saveToken(token) {
  if (!token) {
    throw new Error("Authentication token is missing.");
  }

  localStorage.setItem(TOKEN_KEY, token);
}

export async function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export async function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}
