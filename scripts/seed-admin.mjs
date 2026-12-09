// Creates the admin login user in Supabase Auth.
//
//   node scripts/seed-admin.mjs <email> <password>
//
// With SUPABASE_SERVICE_ROLE_KEY in .env the user is created already
// confirmed. Without it, falls back to a normal sign-up, which needs
// "Confirm email" turned off (Auth -> Providers -> Email) to log in at once.

import { createClient } from "@supabase/supabase-js";
import { loadEnvFile } from "./load-env.mjs";

loadEnvFile();

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error("Usage: node scripts/seed-admin.mjs <email> <password>");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !(serviceKey || publicKey)) {
  console.error("Missing Supabase URL/key in .env");
  process.exit(1);
}

const options = { auth: { persistSession: false, autoRefreshToken: false } };

if (serviceKey) {
  const supabase = createClient(url, serviceKey, options);
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) {
    console.error("Failed:", error.message);
    process.exit(1);
  }
  console.log(`Created confirmed admin user ${data.user.email}`);
} else {
  const supabase = createClient(url, publicKey, options);
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    console.error("Failed:", error.message);
    process.exit(1);
  }
  if (!data.session) {
    console.log(
      `Signed up ${email}, but email confirmation is on. Confirm it in ` +
        "Supabase (Authentication -> Users) or turn off 'Confirm email'.",
    );
  } else {
    console.log(`Created admin user ${email} (logged in OK)`);
  }
}
