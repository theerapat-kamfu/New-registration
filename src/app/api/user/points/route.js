import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth"; 
import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const result = await query(
            "SELECT points_balance FROM users WHERE id = $1", 
            [session.user.id]
        );

        if (result.rows.length === 0) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ 
            points_balance: result.rows[0].points_balance 
        });
    } catch (error) {
        console.error("Database Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}