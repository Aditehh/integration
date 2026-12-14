import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })
    request.cookies.getAll();
    request.cookies.set();
    supabaseResponse.cookies.set()

}