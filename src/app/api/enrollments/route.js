import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new Response("Unauthorized", { status: 401 });
    }

    try{    

        const result = await query(`
            SELECT 
                u.id AS user_id, 
                u.name, 
                u.role, 
                s.subject_code, 
                s.subject_name, 
                r.status
            FROM registrations r 
            LEFT JOIN subjects s ON r.subject_id = s.id 
            LEFT JOIN users u ON r.student_id = u.id 
            WHERE r.student_id = $1  
        `,[session.user.id]);

        return NextResponse.json(result.rows, { status: 200 });

    }catch(error){
        console.error("")
        console.error("Database Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }

}

export async function POST(req) {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const { subject_id, priority_points } = await req.json();
        const student_id = session.user.id;

        if (!subject_id || priority_points === undefined) {
            return NextResponse.json({ error: "Missing information" }, { status: 400 });
        }

        const checkDup = await query(
            "SELECT id FROM registrations WHERE student_id = $1 AND subject_id = $2",
            [student_id, subject_id]
        );
        if (checkDup.rows.length > 0) {
            return NextResponse.json({ message: "You have already registered for this subject." }, { status: 400 });
        }

        const conflictCheck = await query(`
            SELECT s.subject_name, ss.day_of_week, ss.start_time, ss.end_time
            FROM registrations r
            JOIN subject_schedules ss ON r.subject_id = ss.subject_id
            JOIN subjects s ON s.id = r.subject_id
            JOIN subject_schedules new_ss ON new_ss.subject_id = $2
            WHERE r.student_id = $1
            AND ss.day_of_week = new_ss.day_of_week
            AND (
                CAST(new_ss.start_time AS TIME) < CAST(ss.end_time AS TIME)
                AND CAST(new_ss.end_time AS TIME) > CAST(ss.start_time AS TIME)
            )
        `, [student_id, subject_id]);

        if (conflictCheck.rows.length > 0) {
            const conflict = conflictCheck.rows[0];
            return NextResponse.json({ 
                message: `Time conflict with ${conflict.subject_name} on day ${conflict.day_of_week} (${conflict.start_time} - ${conflict.end_time})` 
            }, { status: 400 });
        }

        const userRes = await query("SELECT points_balance FROM users WHERE id = $1", [student_id]);
        const currentBalance = userRes.rows[0]?.points_balance || 0;

        if (priority_points > currentBalance) {
            return NextResponse.json({ message: "Insufficient points balance." }, { status: 400 });
        }

        const subjectRes = await query("SELECT is_processed FROM subjects WHERE id = $1", [subject_id]);
        if (subjectRes.rows[0]?.is_processed) {
            return NextResponse.json({ message: "This subject is already closed." }, { status: 400 });
        }

        try {
            await query("BEGIN");

            await query(`
                INSERT INTO registrations (student_id, subject_id, point_invested, status)
                VALUES ($1, $2, $3, 'pending')
            `, [student_id, subject_id, priority_points]);

            await query(`
                UPDATE users 
                SET points_balance = points_balance - $1 
                WHERE id = $2
            `, [priority_points, student_id]);

            await query("COMMIT");
            return NextResponse.json({ message: "Registration successful!" }, { status: 201 });

        } catch (dbError) {
            await query("ROLLBACK");
            throw dbError;
        }

    } catch (error) {
        console.error("Enrollment Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}