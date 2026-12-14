import { apiFetch, saveAuth } from './client';

export async function login(email, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password },
  });
  const user = {
    token: data.token,
    role: data.role,
    fullName: data.fullName,
    email: email.trim().toLowerCase(),
  };
  saveAuth(user);
  return user;
}

export async function register(fullName, email, password) {
  await apiFetch('/register', {
    method: 'POST',
    body: { fullName: fullName.trim(), email: email.trim(), password },
  });
  return login(email, password); // sign straight in after creating the account
}
