import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://jctzcsclxhsjnwzbsswx.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjdHpjc2NseGhzam53emJzc3d4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MDQzMTksImV4cCI6MjA4ODM4MDMxOX0.l4_1ESAvWpocfF4uO_-BpxyOPaKNJirG-e4jJR5SJbk';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
    // 1. Create a dummy user to test Real RLS
    const email = `testuser${Math.floor(Math.random() * 100000)}@test.com`;
    const { data: authData, error: authErr } = await supabase.auth.signUp({
        email: email,
        password: 'password123'
    });

    if (authErr) {
        console.error('Failed to create test user', authErr);
        return;
    }

    const userId = authData.user?.id;
    if (!userId) {
        console.error('No User ID returned');
        return;
    }

    console.log('Created test user:', userId);

    // test cities
    const { error: error1 } = await supabase.from('cities').upsert([{ id: "11111111-1111-1111-1111-111111111111", user_id: userId, name: 'Test', country: 'US' }]);
    console.log('Cities upsert result:', error1 || 'SUCCESS');

    // test news
    const { error: error2 } = await supabase.from('news_sources').upsert([{ id: "22222222-2222-2222-2222-222222222222", user_id: userId, name: 'Test', url: 'test', enabled: true }]);
    console.log('News upsert result:', error2 || 'SUCCESS');

    // test panels
    const { error: error3 } = await supabase.from('panels').upsert([{ id: "33333333-3333-3333-3333-333333333333", user_id: userId, type: 'test', profile_type: 'personal', settings: { test: 1 } }]);
    console.log('Panels upsert result:', error3 || 'SUCCESS');

    // test tabs
    const { error: error4 } = await supabase.from('tabs').upsert([{ id: "44444444-4444-4444-4444-444444444444", user_id: userId, name: 'test', url: 'test', profile_type: 'personal' }]);
    console.log('Tabs upsert result:', error4 || 'SUCCESS');
}

test();
