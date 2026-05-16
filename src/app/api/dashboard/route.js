import { Query } from "pg";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
    try{
        const res = await query(`
           WITH schedule_summary AS (
            SELECT 
                subject_id,
                STRING_AGG(
                    CASE day_of_week
                        WHEN 1 THEN 'Mon' WHEN 2 THEN 'Tue' WHEN 3 THEN 'Wed' 
                        WHEN 4 THEN 'Thu' WHEN 5 THEN 'Fri' WHEN 6 THEN 'Sat' WHEN 7 THEN 'Sun'
                    END, 
                    '-' ORDER BY day_of_week
                ) || ' ' || 
                TO_CHAR(MIN(start_time), 'HH12:MI AM') || ' - ' || 
                TO_CHAR(MIN(end_time), 'HH12:MI AM') AS schedule_display
            FROM subject_schedules
            GROUP BY subject_id, start_time, end_time
        )
        SELECT 
            s.id, 
            s.subject_code, 
            s.subject_name, 
            s.capacity, 
            s.teacher_id,
            s.is_processed,
            u.name AS teacher_name,
            COUNT(r.id) AS current_enrollment,
            s.capacity - COUNT(r.id) AS remaining_seats,
            COALESCE(ss.schedule_display, 'TBA') AS schedule_display
        FROM subjects s
        LEFT JOIN users u ON s.teacher_id = u.id
        LEFT JOIN registrations r ON s.id = r.subject_id
        LEFT JOIN schedule_summary ss ON s.id = ss.subject_id
        GROUP BY 
            s.id, s.subject_code, s.subject_name, s.capacity, 
            s.is_processed, u.name, ss.schedule_display
        ORDER BY s.subject_code;
            `);
        
            return NextResponse.json(res.rows);

    }catch(error){
        console.error("")
        console.error("Database Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }    
}