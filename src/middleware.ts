import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

const adminRoles = ["ADMIN", "DEVELOPER", "OWNER", "FOUNDER"];
const supportRoles = ["SUPPORT", "ADMIN", "DEVELOPER", "OWNER", "FOUNDER"];
const developerRoles = ["DEVELOPER", "OWNER", "FOUNDER"];

export default withAuth(
  function middleware(request) {
    const path = request.nextUrl.pathname;
    const role = request.nextauth.token?.role as string | undefined;

    if (path.startsWith("/admin/support") && !supportRoles.includes(role || "")) {
      return NextResponse.redirect(new URL("/dashboard?error=forbidden", request.url));
    }
    if (path.startsWith("/admin/discounts") && !developerRoles.includes(role || "")) {
      return NextResponse.redirect(new URL("/admin?error=forbidden", request.url));
    }
    if (path.startsWith("/admin") && !adminRoles.includes(role || "")) {
      return NextResponse.redirect(new URL("/dashboard?error=forbidden", request.url));
    }
    if (path.startsWith("/developer") && !developerRoles.includes(role || "")) {
      return NextResponse.redirect(new URL("/dashboard?error=forbidden", request.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => Boolean(token)
    },
    pages: { signIn: "/login" }
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/developer/:path*", "/checkout/:path*", "/support/tickets/:path*"]
};
