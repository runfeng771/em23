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

async function healthCheck() {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  
  console.log('🔍 Starting comprehensive health check...');
  console.log(`📡 Base URL: ${baseUrl}`);
  
  try {
    // Test health endpoint
    console.log('\n1. Testing health endpoint...');
    const healthResponse = await fetch(`${baseUrl}/api/health`);
    if (healthResponse.ok) {
      console.log('✅ Health endpoint is working');
    } else {
      console.log('❌ Health endpoint failed');
      return false;
    }
    
    // Test accounts endpoint
    console.log('\n2. Testing accounts endpoint...');
    const accountsResponse = await fetch(`${baseUrl}/api/accounts`);
    if (accountsResponse.ok) {
      const accountsData = await accountsResponse.json();
      console.log(`✅ Accounts endpoint working - Found ${accountsData.length} accounts`);
      
      // Verify all expected accounts are present
      const foundAccounts = accountsData.map(acc => acc.email);
      const missingAccounts = accounts.filter(acc => !foundAccounts.includes(acc));
      
      if (missingAccounts.length === 0) {
        console.log('✅ All expected accounts are present in database');
      } else {
        console.log(`❌ Missing accounts: ${missingAccounts.join(', ')}`);
        return false;
      }
    } else {
      console.log('❌ Accounts endpoint failed');
      return false;
    }
    
    // Test email fetching for each account
    console.log('\n3. Testing email fetching for each account...');
    for (const accountEmail of accounts) {
      try {
        // Get account ID
        const accountResponse = await fetch(`${baseUrl}/api/accounts`);
        const accountData = await accountResponse.json();
        const account = accountData.find(acc => acc.email === accountEmail);
        
        if (!account) {
          console.log(`❌ Account ${accountEmail} not found in database`);
          continue;
        }
        
        // Test fetching latest emails
        const fetchResponse = await fetch(`${baseUrl}/api/fetch-latest`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ accountId: account.id })
        });
        
        if (fetchResponse.ok) {
          const fetchResult = await fetchResponse.json();
          console.log(`✅ ${accountEmail}: ${fetchResult.message} (${fetchResult.count || 0} emails)`);
        } else {
          console.log(`❌ ${accountEmail}: Failed to fetch emails`);
        }
        
        // Small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.log(`❌ ${accountEmail}: Error - ${error.message}`);
      }
    }
    
    console.log('\n🎉 Health check completed successfully!');
    return true;
    
  } catch (error) {
    console.error(`❌ Health check failed: ${error.message}`);
    return false;
  }
}

// Run health check
healthCheck().then(success => {
  process.exit(success ? 0 : 1);
});