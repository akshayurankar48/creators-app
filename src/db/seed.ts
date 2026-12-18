// Seeds the shared demo creator (README → Demo accounts). Safe to re-run: resets that account.
// Usage: npm run db:seed
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { Pool } from "pg";
import { hashPassword } from "better-auth/crypto";
import * as schema from "./schema";
import { seedCreatorBookings } from "./sample-data";
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_USER_ID } from "../lib/demo";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });


async function main() {
  await db.delete(schema.user).where(eq(schema.user.email, DEMO_EMAIL));
  await db.insert(schema.user).values({
    id: DEMO_USER_ID,
    name: "Aanya Kapoor",
    email: DEMO_EMAIL,
    emailVerified: true,
  });
  await db.insert(schema.account).values({
    id: "demo-aanya-credential",
    accountId: DEMO_USER_ID,
    providerId: "credential",
    userId: DEMO_USER_ID,
    password: await hashPassword(DEMO_PASSWORD),
  });
  await db.insert(schema.creatorProfile).values({
    userId: DEMO_USER_ID,
    firstName: "Aanya",
    lastName: "Kapoor",
    username: "aanya",
    websiteCompletedAt: new Date(),
  });
  await seedCreatorBookings(db as never, DEMO_USER_ID);
  console.log(`Seeded ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
