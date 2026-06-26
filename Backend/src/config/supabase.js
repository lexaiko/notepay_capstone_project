const { createClient } = require('@supabase/supabase-js');

// Client untuk operasi normal (pakai anon key + RLS aktif)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Client untuk operasi admin (bypass RLS — hanya di backend)
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = { supabase, supabaseAdmin };
