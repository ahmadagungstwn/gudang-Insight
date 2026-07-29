import "dotenv/config";
import { count } from "drizzle-orm";
import { db, sqlite } from "./client.js";
import { user } from "./schema.js";
import { createAuthUser, findUserByEmail } from "../lib/auth-user.js";

const name = process.env.INITIAL_ADMIN_NAME?.trim();
const email = process.env.INITIAL_ADMIN_EMAIL?.trim();
const password = process.env.INITIAL_ADMIN_PASSWORD;

const missingVariables = [
  ["INITIAL_ADMIN_NAME", name],
  ["INITIAL_ADMIN_EMAIL", email],
  ["INITIAL_ADMIN_PASSWORD", password],
]
  .filter(([, value]) => !value)
  .map(([key]) => key);

try {
  if (missingVariables.length) {
    throw new Error(
      `Lengkapi environment variable berikut: ${missingVariables.join(", ")}.`,
    );
  }

  if (password.length < 8) {
    throw new Error("INITIAL_ADMIN_PASSWORD harus memiliki minimal 8 karakter.");
  }

  const [result] = await db.select({ value: count() }).from(user);

  if (result.value > 0) {
    const existingAdmin = await findUserByEmail(email);

    if (existingAdmin) {
      console.log(`Admin ${email.toLowerCase()} sudah tersedia.`);
    } else {
      throw new Error(
        "Database sudah memiliki pengguna. Buat pengguna berikutnya melalui halaman Pengguna.",
      );
    }
  } else {
    await createAuthUser({
      name,
      email,
      password,
      role: "Admin Gudang",
      status: "Aktif",
    });

    console.log(`Admin awal ${email.toLowerCase()} berhasil dibuat.`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  sqlite.close();
}
