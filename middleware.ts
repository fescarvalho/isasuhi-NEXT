// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getConfiguredAdminCredentials, isAuthorizedAdmin } from "@/lib/admin-auth";

export function middleware(req: NextRequest) {
  // Verifica se a rota acessada começa com /admin
  if (req.nextUrl.pathname.startsWith("/admin")) {
    const authHeader = req.headers.get("authorization");

    if (getConfiguredAdminCredentials().length === 0) {
      console.error("ERRO: Variáveis LOGIN e SENHA não definidas no ambiente");
    }

    if (isAuthorizedAdmin(authHeader)) {
      return NextResponse.next();
    }

    // Se falhar, pede login
    return new NextResponse("Acesso Negado", {
      status: 401,
      headers: { "WWW-Authenticate": "Basic realm='Painel Admin'" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
