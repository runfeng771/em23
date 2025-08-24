import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/accounts/[id] - Get single account
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const account = await db.emailAccount.findUnique({
      where: { id: params.id }
    })
    
    if (!account) {
      return NextResponse.json({ error: '账号不存在' }, { status: 404 })
    }
    
    return NextResponse.json(account)
  } catch (error) {
    console.error('获取邮件账号失败:', error)
    return NextResponse.json({ error: '获取邮件账号失败' }, { status: 500 })
  }
}

// PUT /api/accounts/[id] - Update account
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { email, password, imapServer, imapPort, smtpServer, smtpPort, isActive } = await request.json()
    
    const account = await db.emailAccount.update({
      where: { id: params.id },
      data: {
        email,
        password,
        imapServer,
        imapPort,
        smtpServer,
        smtpPort,
        isActive
      }
    })
    
    return NextResponse.json(account)
  } catch (error) {
    console.error('更新邮件账号失败:', error)
    return NextResponse.json({ error: '更新邮件账号失败' }, { status: 500 })
  }
}

// DELETE /api/accounts/[id] - Delete account
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.emailAccount.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除邮件账号失败:', error)
    return NextResponse.json({ error: '删除邮件账号失败' }, { status: 500 })
  }
}