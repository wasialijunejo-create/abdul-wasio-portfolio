# Abdul Wasio – Portfolio

Static site (HTML/CSS/JS) on GitHub Pages + Supabase (database, auth, storage). No Node.js or server needed by visitors.

## 1. Supabase setup
1. Create a project at supabase.com.
2. SQL Editor → paste all of `supabase/schema.sql` → Run.
3. Authentication → Users → Add user (your email + strong password). In Authentication settings, **disable new sign-ups**.
4. SQL Editor → run (use your email):
   `insert into admins(user_id) select id from auth.users where email='YOUR_EMAIL';`
5. Project Settings → API: copy **Project URL** and the **anon public** key into `assets/js/config.js`.
   Never use the `service_role` key anywhere in this repo.

## 2. Deploy on GitHub Pages
1. Create a public GitHub repo, upload all files from this folder (keep `.nojekyll`).
2. Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
3. Your site: `https://YOUR_USERNAME.github.io/REPO_NAME/` (use `YOUR_USERNAME.github.io` as repo name for a root URL).
4. Custom domain (optional): Settings → Pages → Custom domain, then add the DNS records GitHub shows.

## 3. Use it
Open `admin.html` (or "Admin Login" in the navbar), log in, and fill Profile, Education, Skills, Projects, Certificates, Blog, Resume. Uploads go to Supabase Storage.

## Status
Done: public pages, admin CRUD, contact inbox, blog likes/comments, theme, WhatsApp from settings.
Not yet built: AI assistant/chatbot (setting exists, no widget yet), site-wide search, resume preview. Nothing has been tested against a live Supabase project yet.
