# Career BD — Google/Facebook Login + Private Admin Setup (free, no card)

## অবস্থা এখন
- Website-এ Google/Facebook button আছে, কিন্তু config খালি থাকায় disabled — ভুয়া login নয়।
- Server code তৈরি: `server/server.js` + private admin `server/admin.html` (token ছাড়া API 401/503)।
- চালু করতে নিচের account setup লাগবে (owner-এর Google/Facebook দিয়ে, browser-এ)।

## 1) Supabase (free) — login + database
1. supabase.com → Continue with Google (atikul3673@gmail.com) → New project `careerbd` (free, no card)।
2. SQL Editor-এ চালান:
   `create table career_bd_content(id text primary key, kind text, data jsonb, published boolean default true, created_at timestamptz default now()); alter table career_bd_content enable row level security;`
   (কোনো public policy নয় — শুধু server service_role দিয়ে access।)
3. Authentication → Providers → Google ON; Facebook ON।
   - Google: Google Cloud Console → OAuth client (Web) → redirect URI Supabase provider page-এ দেখানো `https://<project>.supabase.co/auth/v1/callback` → Client ID/Secret Supabase-এ বসান।
   - Facebook: developers.facebook.com → Create App → Facebook Login → Valid OAuth Redirect URI একই Supabase callback → App ID/Secret Supabase-এ বসান। Privacy Policy URL: https://careerbd.onrender.com/ (আলাদা privacy page করা ভালো)।
4. Authentication → URL Configuration → Site URL `https://careerbd.onrender.com`, Redirect URLs-এ ৬টি site যোগ করুন।
5. Project Settings → API → Project URL + anon public key `config.js`-এ বসান (service_role কখনো নয়)।

## 2) Render (existing free account) — admin server
1. Render → New → Web Service → repo atikul3673/studyera-demo → name `careerbd-api`, Free, build `true`, start `node server/server.js`।
2. Environment: `ADMIN_TOKEN` = নিজের গোপন token, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (শুধু server-এ)।
3. Deploy হলে `https://careerbd-api.onrender.com/api/health` ও `/admin` (token দিয়ে) যাচাই।
4. `config.js`-এ `apiBase: "https://careerbd-api.onrender.com"` বসিয়ে push + ৬ site manual deploy।

## 3) Search Console / Bing (indexing)
- Verification file `google85a60067c9f4b7ec.html` + Bing meta/file live আছে।
- search.google.com/search-console (atikul3673@gmail.com): careerbd + scholarshipbd property → Verify → Sitemaps → `sitemap.xml` submit। বাকি ৪টি property যোগ করে একইভাবে।
- bing.com/webmasters: একইভাবে verify + sitemap submit।
- Index হতে দিন–সপ্তাহ লাগতে পারে; নাম search-এ আসা guaranteed নয়। Chrome-এ সরাসরি URL খুললে আসে, Google search-এ আসতে indexing লাগে — দুটো আলাদা।
