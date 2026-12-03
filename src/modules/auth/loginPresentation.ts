export function friendlyAuthError(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';
  if (['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password', 'auth/invalid-login-credentials'].includes(code)) return 'E-mail ou senha incorretos.';
  if (code === 'auth/too-many-requests') return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
  if (code === 'auth/network-request-failed') return 'Não foi possível conectar. Confira sua conexão e tente novamente.';
  return 'Não foi possível entrar. Confira os dados e tente novamente.';
}

export function safeLoginTarget(path: unknown): string | null {
  return typeof path === 'string' && (path === '/platform' || /^\/[a-z0-9]+(?:-[a-z0-9]+)*\/app(?:\/[A-Za-z0-9_-]+)*\/?$/.test(path)) ? path : null;
}

export function clinicLoginTarget(value: string): string | null {
  const slug = value.trim().toLowerCase();
  return slug.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? '/' + slug + '/app' : null;
}
