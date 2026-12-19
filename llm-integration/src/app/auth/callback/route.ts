// import { NextResponse } from "next/server";
// import { createClient } from "@/lib/supabase/server";

// export async function GET(request: Request) {
//     const { searchParams, origin } = new URL(request.url);

//     const code = searchParams.get("code");

//     if (code) {
//         const supabase = await createClient();

//         const { error } = await supabase.auth.exchangeCodeForSession(code);//its doing shit like 
//         //result = await supabase.auth.-----
//         //error=result.error

//         if (!error) {
//             return NextResponse.redirect(`${origin}/`);
//             //ts cheks error xaki nai xa bhane failed ma janxa natra dash ma 
//         }
//     }

//     return NextResponse.redirect(`${origin}/login?error=confirmation_failed`);
// }