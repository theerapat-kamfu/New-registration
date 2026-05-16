import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import pool from "@/lib/db";

export async function POST(req) {

  const client = await pool.connect();

  try {
    const { username, password, name, role } = await req.json();

    await client.query("BEGIN");

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (username, password, name, role, points_balance)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, username;
    `;

    const startingPoints = (role === 'TEACHER') ? 0 : 100; 
    const values = [username, hashedPassword, name, role || 'STUDENT', startingPoints];

    const result = await client.query(sql, values);

    await client.query("COMMIT")
    return NextResponse.json({ message: "สมัครสมาชิกสำเร็จ" }, { status: 201 });

 } catch (error) {
    await client.query("ROLLBACK");
    
    if (error.code === '23505') {
      return NextResponse.json({ error: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว" }, { status: 400 });
    }

    console.error("Registration Error:", error); 
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในระบบ" }, { status: 500 });

  } finally {
    client.release();
  }
}