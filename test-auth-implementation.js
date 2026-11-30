// Quick test script to verify auth implementation
// Run with: node test-auth-implementation.js

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Social Auth & Guest Checkout Implementation...\n');

const tests = [
    {
        name: 'Social Login Component',
        file: 'components/auth/SocialLoginButtons.tsx',
        check: (content) => {
            return content.includes('signInWithGoogle') && 
                   content.includes('signInWithGithub') &&
                   content.includes('Google') &&
                   content.includes('GitHub');
        }
    },
    {
        name: 'Login Page Integration',
        file: 'app/login/page.tsx',
        check: (content) => {
            return content.includes('SocialLoginButtons') &&
                   content.includes('mode="login"');
        }
    },
    {
        name: 'Register Page Integration',
        file: 'app/register/page.tsx',
        check: (content) => {
            return content.includes('SocialLoginButtons') &&
                   content.includes('mode="register"');
        }
    },
    {
        name: 'Checkout Guest Support',
        file: 'app/checkout/page.tsx',
        check: (content) => {
            const hasCreateClient = content.includes('createClient');
            const hasCheckoutAsGuest = content.includes('Checkout as Guest');
            const hasUserPlus = content.includes('UserPlus');
            console.log(`  Debug: createClient=${hasCreateClient}, Checkout as Guest=${hasCheckoutAsGuest}, UserPlus=${hasUserPlus}`);
            return hasCreateClient && hasCheckoutAsGuest && hasUserPlus;
        }
    },
    {
        name: 'Auth Callback OAuth Handling',
        file: 'app/auth/callback/route.ts',
        check: (content) => {
            return content.includes('user_profiles') &&
                   content.includes('user_metadata') &&
                   content.includes('OAuth');
        }
    },
    {
        name: 'Middleware Guest Checkout',
        file: 'lib/supabase/middleware.ts',
        check: (content) => {
            return !content.includes("'/checkout'") ||
                   content.includes('protectedPaths = ["/account"]');
        }
    },
    {
        name: 'Auth Error Page',
        file: 'app/auth/auth-code-error/page.tsx',
        check: (content) => {
            return content.includes('Authentication Error') &&
                   content.includes('Try Again');
        }
    }
];

let passed = 0;
let failed = 0;

tests.forEach(test => {
    try {
        const filePath = path.join(__dirname, test.file);
        if (fs.existsSync(filePath)) {
            const content = fs.readFileSync(filePath, 'utf8');
            if (test.check(content)) {
                console.log(`✅ ${test.name}`);
                passed++;
            } else {
                console.log(`❌ ${test.name} - Implementation incomplete`);
                failed++;
            }
        } else {
            console.log(`❌ ${test.name} - File not found: ${test.file}`);
            failed++;
        }
    } catch (error) {
        console.log(`❌ ${test.name} - Error: ${error.message}`);
        failed++;
    }
});

console.log(`\n📊 Test Results:`);
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`📈 Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%`);

if (failed === 0) {
    console.log('\n🎉 All tests passed! Implementation looks good.');
    console.log('📋 Next steps:');
    console.log('1. Configure OAuth providers in Supabase Dashboard');
    console.log('2. Test social login in development');
    console.log('3. Test guest checkout flow');
    console.log('4. Deploy and test in production');
} else {
    console.log('\n⚠️  Some tests failed. Please review the implementation.');
}