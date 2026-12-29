interface AdminCredential {
  user: string;
  pass: string;
}

/**
 * Carrega as credenciais administrativas configuradas nas variáveis de ambiente:
 * - LOGIN / SENHA (admin principal)
 * - LOGIN_2 / SENHA_2 (segundo admin)
 * - ADMIN_USERS (opcional, formato: "user1:pass1,user2:pass2")
 */
export function getConfiguredAdminCredentials(): AdminCredential[] {
  const credentials: AdminCredential[] = [];

  if (process.env.LOGIN && process.env.SENHA) {
    credentials.push({ user: process.env.LOGIN, pass: process.env.SENHA });
  }

  if (process.env.LOGIN_2 && process.env.SENHA_2) {
    credentials.push({ user: process.env.LOGIN_2, pass: process.env.SENHA_2 });
  }

  if (process.env.ADMIN_USERS) {
    const entries = process.env.ADMIN_USERS.split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);

    for (const entry of entries) {
      const separatorIndex = entry.indexOf(":");
      if (separatorIndex > 0) {
        const user = entry.slice(0, separatorIndex).trim();
        const pass = entry.slice(separatorIndex + 1);
        if (user && pass) {
          credentials.push({ user, pass });
        }
      }
    }
  }

  return credentials;
}

export function isAuthorizedAdmin(authHeader: string | null): boolean {
  const credentials = getConfiguredAdminCredentials();
  if (credentials.length === 0 || !authHeader) {
    return false;
  }

  const [scheme, encoded] = authHeader.split(" ");
  if (scheme !== "Basic" || !encoded) {
    return false;
  }

  try {
    const decoded = atob(encoded);
    const separatorIndex = decoded.indexOf(":");
    if (separatorIndex < 0) return false;

    const user = decoded.slice(0, separatorIndex);
    const pass = decoded.slice(separatorIndex + 1);

    return credentials.some((cred) => cred.user === user && cred.pass === pass);
  } catch {
    return false;
  }
}
