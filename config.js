/* Career BD public config — fill after free Supabase + Render server setup.
   supabaseAnonKey is the public anon key (safe only with RLS enabled).
   NEVER put service_role key, Facebook app secret or admin token here. */
window.CAREER_BD_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  apiBase: "" /* e.g. https://careerbd-api.onrender.com */
};
(function(){var c=window.CAREER_BD_CONFIG;
  if(c.apiBase){window.CAREER_BD_ENTRIES_URL=c.apiBase.replace(/\/$/,"")+"/api/entries";
    window.CAREER_BD_NOTICES_URL=c.apiBase.replace(/\/$/,"")+"/api/notices";}})();
