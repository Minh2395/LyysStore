import { auth } from "@/auth";
import { NextResponse } from "next/server";

export const proxy = auth((req) => {
  const role = req.auth?.user?.role;
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/dashboard") &&
    (!req.auth || !["ADMIN", "STAFF"].includes(role ?? ""))
  ) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  const customerRoutes = ["/checkout", "/profile", "/orders"];
  if (
    customerRoutes.some((path) => pathname.startsWith(path)) &&
    (!req.auth || role !== "USER")
  ) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // '/((?!auth).*)(.+)|/verify',
    // "/((?!api|_next/static|_next/image|favicon.ico|/|/auth).*)",
    "/((?!api|_next/static|_next/image|favicon.ico|auth|verify|$).*)",
  ],
};
