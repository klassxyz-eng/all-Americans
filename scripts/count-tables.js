
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function countTables() {
  const { data, error } = await supabase
    .rpc('get_tables_count'); // If we don't have this, we try SQL

  if (error) {
    // Try raw SQL if possible, but supabase-js doesn't have a direct raw SQL method anymore?
    // Actually, we can use the PostgREST root endpoint to list tables.
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        Authorization: `Bearer ${supabaseKey}`,
        apikey: supabaseKey,
      },
    });
    const schema = await response.json();
    const tables = Object.keys(schema.definitions || {});
    console.log(`Found ${tables.length} tables: ${tables.join(', ')}`);
    process.exit(0);
  }

  console.log(data);
}

countTables();
