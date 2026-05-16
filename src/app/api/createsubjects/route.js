import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { subject_code, subject_name, capacity, start_time, end_time, days } = await req.json();
        const teacherId = session.user.id;

        if (!subject_code || !subject_name || !capacity) {
            return NextResponse.json({ message: "Missing required basic fields" }, { status: 400 });
        }
        if (!days || !Array.isArray(days) || days.length === 0) {
            return NextResponse.json({ message: "Please select at least one teaching day" }, { status: 400 });
        }

        const checkDuplicate = await query(
            "SELECT id FROM subjects WHERE upper(subject_code) = upper($1)",
            [subject_code]
        );
        if (checkDuplicate.rows.length > 0) {
            return NextResponse.json({ message: "This subject code already exists." }, { status: 400 });
        }

        for (const day of days) {
            const teacherConflict = await query(`
                SELECT s.subject_name, ss.day_of_week, ss.start_time, ss.end_time
                FROM subjects s
                JOIN subject_schedules ss ON s.id = ss.subject_id
                WHERE s.teacher_id = $1
                AND ss.day_of_week = $2
                AND (
                    CAST($3 AS TIME) < CAST(ss.end_time AS TIME)
                    AND CAST($4 AS TIME) > CAST(ss.start_time AS TIME)
                )
            `, [teacherId, parseInt(day), start_time, end_time]);

            if (teacherConflict.rows.length > 0) {
                const conflict = teacherConflict.rows[0];
                return NextResponse.json({ 
                    message: `คุณมีสอนวิชา ${conflict.subject_name} อยู่แล้วในวันนี้ ช่วงเวลา ${conflict.start_time} - ${conflict.end_time}` 
                }, { status: 400 });
            }
        }

        await query('BEGIN'); 

        try {
            const subjectResult = await query(`
                INSERT INTO subjects (subject_code, subject_name, capacity, teacher_id, is_processed)
                VALUES ($1, $2, $3, $4, false)
                RETURNING id
            `, [subject_code, subject_name, parseInt(capacity), teacherId]);

            const newSubjectId = subjectResult.rows[0].id;

            for (const day of days) {
                await query(`
                    INSERT INTO subject_schedules (subject_id, day_of_week, start_time, end_time)
                    VALUES ($1, $2, $3, $4)
                `, [newSubjectId, parseInt(day), start_time, end_time]);
            }

            await query('COMMIT');
            
            return NextResponse.json({ 
                message: "Subject and Schedule created successfully!",
                subjectId: newSubjectId 
            }, { status: 201 });

        } catch (innerError) {
            await query('ROLLBACK');
            throw innerError; 
        }

    } catch (error) {
        console.error("Critical Create Subject Error:", error);
        return NextResponse.json({ 
            error: "Internal Server Error",
            message: error.message || "Internal Server Error" 
        }, { status: 500 });
    }
}