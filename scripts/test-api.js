const accounts = [
  'Steven@HH.email.cn',
  '18@HH.email.cn',
  '168@HH.email.cn',
  '1688@HH.email.cn',
  'BOSS@HH.email.cn',
  'support@HH.email.cn',
  '99@HH.email.cn',
  '520@HH.email.cn'
];

async function testAPIEndpoints() {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  
  console.log('🧪 Starting comprehensive API endpoint testing...');
  console.log(`📡 Base URL: ${baseUrl}`);
  
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };
  
  // Helper function to run a test
  async function runTest(name, testFn) {
    try {
      console.log(`\n🔍 Testing: ${name}`);
      const result = await testFn();
      if (result.success) {
        console.log(`✅ ${name}: ${result.message}`);
        results.passed++;
      } else {
        console.log(`❌ ${name}: ${result.message}`);
        results.failed++;
      }
      results.tests.push({ name, ...result });
    } catch (error) {
      console.log(`❌ ${name}: ${error.message}`);
      results.failed++;
      results.tests.push({ name, success: false, message: error.message });
    }
  }
  
  // Test 1: Health Check
  await runTest('Health Check', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    if (response.ok) {
      const data = await response.json();
      return { success: true, message: `Health check passed: ${data.message}` };
    }
    return { success: false, message: `Health check failed: ${response.status}` };
  });
  
  // Test 2: Get Accounts
  await runTest('Get Accounts', async () => {
    const response = await fetch(`${baseUrl}/api/accounts`);
    if (response.ok) {
      const data = await response.json();
      return { success: true, message: `Found ${data.length} accounts` };
    }
    return { success: false, message: `Failed to get accounts: ${response.status}` };
  });
  
  // Test 3: Get Single Account
  await runTest('Get Single Account', async () => {
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    const accountsData = await accountsResponse.json();
    if (accountsData.length > 0) {
      const accountId = accountsData[0].id;
      const response = await fetch(`${baseUrl}/api/accounts/${accountId}`);
      if (response.ok) {
        const data = await response.json();
        return { success: true, message: `Got account: ${data.email}` };
      }
    }
    return { success: false, message: 'Failed to get single account' };
  });
  
  // Test 4: Get Emails
  await runTest('Get Emails', async () => {
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    const accountsData = await accountsResponse.json();
    if (accountsData.length > 0) {
      const accountId = accountsData[0].id;
      const response = await fetch(`${baseUrl}/api/emails?accountId=${accountId}&folder=inbox`);
      if (response.ok) {
        const data = await response.json();
        return { success: true, message: `Found ${data.length} emails` };
      }
    }
    return { success: false, message: 'Failed to get emails' };
  });
  
  // Test 5: Fetch Latest Emails
  await runTest('Fetch Latest Emails', async () => {
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    const accountsData = await accountsResponse.json();
    if (accountsData.length > 0) {
      const accountId = accountsData[0].id;
      const response = await fetch(`${baseUrl}/api/fetch-latest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId })
      });
      if (response.ok) {
        const data = await response.json();
        return { success: true, message: `Fetched ${data.count || 0} latest emails` };
      }
    }
    return { success: false, message: 'Failed to fetch latest emails' };
  });
  
  // Test 6: Refresh Emails
  await runTest('Refresh Emails', async () => {
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    const accountsData = await accountsResponse.json();
    if (accountsData.length > 0) {
      const accountId = accountsData[0].id;
      const response = await fetch(`${baseUrl}/api/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId })
      });
      if (response.ok) {
        const data = await response.json();
        return { success: true, message: `Refreshed emails: ${data.message}` };
      }
    }
    return { success: false, message: 'Failed to refresh emails' };
  });
  
  // Test 7: Send Email (basic test)
  await runTest('Send Email', async () => {
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    const accountsData = await accountsResponse.json();
    if (accountsData.length > 0) {
      const accountId = accountsData[0].id;
      const response = await fetch(`${baseUrl}/api/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId,
          to: 'test@example.com',
          subject: 'Test Email',
          body: 'This is a test email',
          htmlBody: '<p>This is a test email</p>'
        })
      });
      if (response.ok) {
        const data = await response.json();
        return { success: true, message: `Email sent: ${data.message}` };
      } else {
        const error = await response.json();
        return { success: false, message: `Failed to send email: ${error.error}` };
      }
    }
    return { success: false, message: 'Failed to send email' };
  });
  
  // Test 8: Debug Info
  await runTest('Debug Info', async () => {
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    const accountsData = await accountsResponse.json();
    if (accountsData.length > 0) {
      const accountId = accountsData[0].id;
      const response = await fetch(`${baseUrl}/api/debug?accountId=${accountId}`);
      if (response.ok) {
        const data = await response.json();
        return { success: true, message: `Debug info: ${data.stats.totalCount} total emails` };
      }
    }
    return { success: false, message: 'Failed to get debug info' };
  });
  
  // Test 9: Cleanup
  await runTest('Cleanup', async () => {
    const response = await fetch(`${baseUrl}/api/cleanup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (response.ok) {
      const data = await response.json();
      return { success: true, message: `Cleanup completed: ${data.message}` };
    }
    return { success: false, message: 'Failed to cleanup' };
  });
  
  // Test 10: Force Refresh
  await runTest('Force Refresh', async () => {
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    const accountsData = await accountsResponse.json();
    if (accountsData.length > 0) {
      const accountId = accountsData[0].id;
      const response = await fetch(`${baseUrl}/api/force-refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId })
      });
      if (response.ok) {
        const data = await response.json();
        return { success: true, message: `Force refresh: ${data.message}` };
      } else {
        const error = await response.json();
        return { success: false, message: `Failed to force refresh: ${error.error}` };
      }
    }
    return { success: false, message: 'Failed to force refresh' };
  });
  
  // Print summary
  console.log('\n📊 Test Summary:');
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📝 Total: ${results.tests.length}`);
  
  if (results.failed === 0) {
    console.log('\n🎉 All tests passed! The API is working correctly.');
    return true;
  } else {
    console.log('\n⚠️  Some tests failed. Please check the implementation.');
    return false;
  }
}

// Run the tests
testAPIEndpoints().then(success => {
  process.exit(success ? 0 : 1);
});