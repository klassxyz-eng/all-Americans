
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectPolicies() {
  const pat = process.env.SUPABASE_ACCESS_TOKEN;
  const projectRef = process.env.SUPABASE_PROJECT_REF || new URL(supabaseUrl).hostname.split('.')[0];

  if (!pat) {
    console.error('Missing SUPABASE_ACCESS_TOKEN environment variable');
    process.exit(1);
  }
  
  const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/tables`, {
    headers: { 'Authorization': `Bearer ${pat}` }
  });
  const data = await response.json();
  console.log(JSON.stringify(data, null, 2));
}

inspectPolicies().catch(console.error);
