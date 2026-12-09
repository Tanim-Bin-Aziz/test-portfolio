# Turning on uploads and the dashboard

Use a new Supabase project and a new R2 bucket for this site.

## 1. Supabase (database and login)
1. Create a project at supabase.com.
2. SQL Editor: paste all of `supabase-setup.sql` and run it.
3. Authentication > Users > Add user: this email and password is the studio login.
4. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
   Any signed-in user can edit the site, so this matters.

## 2. Cloudflare R2 (images, videos, PDFs)
1. Create a bucket (for example `bithi-portfolio-media`) and enable public access.
2. Create an API token with Object Read & Write for that bucket.
3. Bucket > Settings > CORS policy (add your live domain when you deploy):

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["*"]
  }
]
```

## 3. Keys
Copy `.env.example` to `.env.local`, fill it in, then run `npm run dev`
and sign in at http://localhost:3000/login.
