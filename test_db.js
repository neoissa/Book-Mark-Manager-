import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jctzcsclxhsjnwzbsswx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjdHpjc2NseGhzam53emJzc3d4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MDQzMTksImV4cCI6MjA4ODM4MDMxOX0.l4_1ESAvWpocfF4uO_-BpxyOPaKNJirG-e4jJR5SJbk';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
    console.log("Testing Supabase connection...");

    // Try to sign in or sign up
    const email = `test-${Math.random().toString(36).substring(7)}@example.com`;
    const password = 'password123';

    console.log(`Signing up with ${email}...`);
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password
    });

    if (signUpError) {
        console.error("Sign up error:", signUpError.message);
        return;
    }

    const user = signUpData.user;
    console.log("Signed up successfully. User ID:", user.id);

    // Test Insert
    console.log("Testing Insert into 'bookmarks'...");
    const bookmarkId = crypto.randomUUID();
    const { error: insertError } = await supabase.from('bookmarks').insert({
        id: bookmarkId,
        user_id: user.id,
        title: 'Test Bookmark',
        url: 'https://example.com',
        profile_type: 'personal',
        description: 'Test description',
        tags: ['test'],
        favorite: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    });

    if (insertError) {
        console.error("Insert error:", insertError.message);
        if (insertError.message.includes("new row violates row level security policy")) {
            console.error("🚨 RLS is BLOCKING INSERTS!");
        }
    } else {
        console.log("✅ Insert successful!");
    }

    // Test Select
    console.log("Testing Select from 'bookmarks'...");
    const { data: selectData, error: selectError } = await supabase.from('bookmarks').select('*').eq('id', bookmarkId);
    if (selectError) {
        console.error("Select error:", selectError.message);
    } else {
        console.log("✅ Select successful! Count:", selectData.length);
    }

    // Test Delete
    console.log("Testing Delete from 'bookmarks'...");
    const { error: deleteError } = await supabase.from('bookmarks').delete().eq('id', bookmarkId);
    if (deleteError) {
        console.error("Delete error:", deleteError.message);
    } else {
        console.log("✅ Delete successful!");
    }
}

test();
