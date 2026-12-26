import { updateSession } from "@/lib/supabase/proxy";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
    return await updateSession(request);
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
//normal function returns number, date, chars, tables
//trigger function returns a trigger ie a specialized command that the databaes automatically performs when a particular activity is performed in the database (easy to understand diff to fucking write the queries)