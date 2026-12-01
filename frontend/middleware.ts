import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const role = req.auth?.user?.role;
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/dashboard")) {
    if (!req.auth || !["ADMIN", "STAFF"].includes(role ?? "")) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
  }

  const protectedRoutes = ["/checkout", "/profile", "/orders"];

  const isProtected = protectedRoutes.some((path) => pathname.startsWith(path));

  if (isProtected && (!req.auth || role !== "USER")) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  return NextResponse.next();
});
