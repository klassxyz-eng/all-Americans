
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkState() {
  console.log('--- Database State Check ---');
  
  // 1. Get all tables and their row counts + RLS status
  // We'll use a single query for this
  const query = `
    SELECT 
      t.relname as table_name,
      t.relrowlevelsecurity as rls_enabled,
      (SELECT count(*) FROM "public"."${'table_placeholder'}") as row_count
    FROM pg_class t
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public' AND t.relkind = 'r';
  `;
  
  // Since we can't easily run raw SQL via supabase-js without a custom function,
  // we'll fetch the list of tables first, then check them one by one.
  
  const response = await fetch(`${supabaseUrl}/rest/v1/`, {
    headers: {
      Authorization: `Bearer ${supabaseKey}`,
      apikey: supabaseKey,
    },
  });
  const schemaData = await response.json();
  const tables = Object.keys(schemaData.definitions || {});
  
  const stats = [];
  for (const table of tables) {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });
    
    stats.push({
      table,
      rows: error ? 'Error fetching count' : count,
    });
  }
  
  console.log('Tables and Row Counts:');
  console.table(stats);

  // 2. Check for common issues (simplified check)
  console.log('\n--- Potential Issues Observed ---');
  const emptyTables = stats.filter(s => s.rows === 0).map(s => s.table);
  if (emptyTables.length > 0) {
    console.log(`- Empty tables (might need data): ${emptyTables.join(', ')}`);
  } else {
    console.log('- No empty tables found.');
  }

  // 3. Check if we can reach the API
  console.log('- Connection: Successful');
}

checkState().catch(console.error);
