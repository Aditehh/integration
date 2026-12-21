import { db } from "@/prisma/db";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    try {
        // 1. Authenticate user
        const supabase = await createClient();

        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            return Response.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // 2. Fetch only the authenticated user's profile
        const profile = await db.orm.public.User
            .where({ id: user.id })
            .first();

        if (!profile) {
            return Response.json(
                { error: "User profile not found" },
                { status: 404 }
            );
        }

        return Response.json(profile);

    } catch (error) {
        console.error("Error fetching user profile:", error);

        return Response.json(
            { error: "Failed to fetch user profile" },
            { status: 500 }
        );
    }
}
