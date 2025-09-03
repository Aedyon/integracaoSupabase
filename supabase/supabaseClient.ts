import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://rojhemgybkdbujyguspn.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvamhlbWd5YmtkYnVqeWd1c3BuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MjExODksImV4cCI6MjA3MjQ5NzE4OX0.CexsEo-wjUSfDlpjjunMcDkE4y8kkxzQCG1qdEK3D5s";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
