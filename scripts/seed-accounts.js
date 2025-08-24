const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const accounts = [
  {
    email: 'Steven@HH.email.cn',
    password: 'KftcWviBjFcgnwfJ',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  },
  {
    email: '18@HH.email.cn',
    password: 'yuHKfnKvCqmw6HNN',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  },
  {
    email: '168@HH.email.cn',
    password: 'KWf2YAGsPE5xWP3G',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  },
  {
    email: '1688@HH.email.cn',
    password: '4kIYwAgzCsaGQBMT',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  },
  {
    email: 'BOSS@HH.email.cn',
    password: 'EwGEZHiEjuqsdQj9',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  },
  {
    email: 'support@HH.email.cn',
    password: '76sbGb3kcryNP7jh',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  },
  {
    email: '99@HH.email.cn',
    password: 'tX7Vv2AsFZ2dBFV6',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  },
  {
    email: '520@HH.email.cn',
    password: 'ZSKpi62wtHKAqq2c',
    imapServer: 'imap.email.cn',
    imapPort: 993,
    smtpServer: 'smtp.email.cn',
    smtpPort: 465
  }
];

async function seedAccounts() {
  try {
    console.log('开始添加邮件账号到数据库...');
    
    for (const account of accounts) {
      try {
        // 检查账号是否已存在
        const existingAccount = await prisma.emailAccount.findUnique({
          where: { email: account.email }
        });
        
        if (existingAccount) {
          console.log(`账号 ${account.email} 已存在，跳过`);
          continue;
        }
        
        // 创建新账号
        const newAccount = await prisma.emailAccount.create({
          data: account
        });
        
        console.log(`✅ 成功添加账号: ${newAccount.email}`);
      } catch (error) {
        console.error(`❌ 添加账号 ${account.email} 失败:`, error.message);
      }
    }
    
    console.log('\n🎉 所有账号添加完成！');
    
    // 显示所有账号
    const allAccounts = await prisma.emailAccount.findMany({
      orderBy: { createdAt: 'desc' }
    });
    
    console.log('\n📧 当前数据库中的所有账号:');
    allAccounts.forEach((account, index) => {
      console.log(`${index + 1}. ${account.email} - ${account.isActive ? '✅ 活跃' : '❌ 非活跃'}`);
    });
    
    console.log(`\n📊 总计: ${allAccounts.length} 个账号`);
    
  } catch (error) {
    console.error('❌ 添加账号时发生错误:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedAccounts();