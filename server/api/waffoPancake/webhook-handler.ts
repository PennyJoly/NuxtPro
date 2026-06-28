import { defineEventHandler, readBody,readRawBody } from 'h3'
import { WebhookEventType } from "@waffo/pancake-ts";

import crypto from 'node:crypto'

const config = useRuntimeConfig()

// 用于存储已处理的事件ID，防止重复处理
// 在生产环境中应该使用Redis或数据库来存储
const processedEvents = new Set<string>()

export default defineEventHandler(async (event) => {
  
  try {
    // 1. 获取原始请求体（Buffer格式）
    const body = await readRawBody(event)

    if (!body) {
      console.error('Empty webhook body')
      return { status: 'error', message: 'Empty body' }
    }

    const signature = event.node.req.headers['x-waffo-signature'] as string

    const webhookSecret = config.waffoPancake.webhookSecret

    // 2. 使用原始body验证签名
    const waffoPancakeVirify = verifyWebhookSignature(body, signature, webhookSecret)

    if (!signature || !waffoPancakeVirify) {
      return { status: 'error', message: 'Invalid signature' }
    }

    // 3. 解析JSON对象用于业务处理
    const payload = JSON.parse(body.toString())

    //console.log('waffoPancakeEvent', payload)

    // 4. 检查是否已处理过该事件（幂等性检查）
    const eventId = payload.eventId
    if (!eventId) {
      console.error('Missing event ID in webhook payload')
      return { status: 'error', message: 'Missing event ID' }
    }
    
    if (processedEvents.has(eventId)) {
      console.log(`Event ${eventId} already processed, skipping`)
      return { status: 'success', message: 'Event already processed' }
    }
    
    // 5. 传递原始事件对象给处理函数
    setTimeout(() => processWebhookEvent(payload,""), 0)
    
    // 6. 标记事件为已处理
   processedEvents.add(eventId)
    
    //设置过期清理（仅适用于内存存储，生产环境应使用Redis TTL）
    setTimeout(() => {
      processedEvents.delete(eventId)
    }, 24 * 60 * 60 * 1000) // 24小时后清理
    
    // 7. 立即返回成功响应
    return { status: 'success', message: 'Webhook received' }
  } catch (error) {
    console.error('Error processing webhook:', error)
    return { status: 'error', message: 'Internal server error' }
  }
})

// 解析签名头部 
function parseSignatureHeader(header: string) {
  const parts: Record<string, string> = {};
  for (const pair of header.split(',')) {
    const [key, ...rest] = pair.split('=');
    parts[key.trim()] = rest.join('=').trim();
  }
  return parts;
}

// 验证Webhook签名
async function verifyWebhookSignature(rawBody:any, signatureHeader:string, publicKey:string) {
  const { t, v1 } = parseSignatureHeader(signatureHeader);
  if (!t || !v1) return false;

  // Replay protection: 5-minute tolerance
  const tolerance = 5 * 60 * 1000;
  if (Math.abs(Date.now() - Number(t)) > tolerance) return false;

  // Verify RSA-SHA256 signature
  const signatureInput = `${t}.${rawBody}`;
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(signatureInput);
  return verifier.verify(publicKey, v1, 'base64');
}

// 处理 webhook 事件的具体业务逻辑
async function processWebhookEvent(waffoPancakeEvent: any,waffo:any) {
  try {
    const eventType = waffoPancakeEvent.eventType
    const eventData = waffoPancakeEvent.data // 使用Stripe解析后的对象
    
    //console.log(`Processing ${eventType} event:`, stripeEvent)
    
    // 根据事件类型处理不同的业务逻辑
    switch (eventType) {
      case WebhookEventType.OrderCompleted:
        await handleCheckoutCompleted(eventData) // 传入解析后的数据
        break
      case WebhookEventType.SubscriptionPaymentSucceeded:
        await handleSubscriptionSucceeded(eventData)
        break
      case WebhookEventType.SubscriptionActivated:
        await handleSubscriptionCreated(eventData)
        break
      case WebhookEventType.SubscriptionUpdated:
        await handleSubscriptionUpdated(eventData)
        break
      case WebhookEventType.SubscriptionCanceled:
        await handleSubscriptionDeleted(eventData)
        break
      default:
        console.log(`Unhandled event type: ${eventType}`)
    }
    
    console.log(`Successfully processed ${eventType} event`)
  } catch (error) {
    console.error('Error in webhook event processing:', error)
    // 在生产环境中，应该将失败的事件保存到数据库中，以便后续重试
  }
}

// 以下是各种事件处理函数的实现
async function handleCheckoutCompleted(payload: any) {
  console.log('handleCheckoutCompleted',payload)
  //发送邮件
  await sendEmail(payload);
}
//详情可参考：https://docs.stripe.com/api/events/types?lang=curl
async function handleSubscriptionSucceeded(payload: any) {
  // 实现支付成功处理逻辑
  console.log('handleSubscriptionSucceeded')
}

async function handlePaymentIntentFailed(payload: any) {
  // 实现支付失败的处理逻辑
  console.log('handlePaymentIntentFailed')
}

async function handleSubscriptionCreated(payload: any) {
  // 实现新订阅创建的处理逻辑，此时可发送欢迎邮件
  console.log('handleSubscriptionCreated')
}

async function handleSubscriptionUpdated(payload: any) {
  // 实现订阅状态变更的处理逻辑，同步订阅状态到本地数据库
 
  console.log('handleSubscriptionUpdated')
}

async function handleSubscriptionDeleted(payload: any) {
  // 实现订阅取消或到期的逻辑，关闭订阅相关服务权限
  console.log('handleSubscriptionDeleted')
}

//发送邮件
async function sendEmail(payload: any) {
  
  // 直接使用产品信息（无需额外API调用）
  const productDetails = {
    name: payload.productName,
    price: payload.amount,
    currency: payload.currency
  };

  // 修正数据获取方式
  const userEmail = payload.buyerEmail
  const userName = payload.buyerEmail
  const orderId = payload.orderId
  
  if (!userEmail) {
    console.error('No customer email found in payload')
    return
  }

  // 根据地区选择模板
  let templateSuffix = 'us'
  // if (region === 'CN') {
  //   templateSuffix = 'cn'
  // } else if (region === 'HK') {
  //   templateSuffix = 'hk'
  // } else if (region === 'JP') {
  //   templateSuffix = 'jp'
  // }

  const response = await $fetch('/api/resend/send', {
    method: 'POST',
    body: {
      email: userEmail,
      template: `purchase-thanks-${templateSuffix}`, // 使用带后缀的模板名称
      data: {
        name: userName,
        order_id: orderId,
        product_plan: productDetails.name,
        amount: (productDetails.price/100).toFixed(2),
        currency: productDetails.currency,
        purchase_date: new Date().toLocaleDateString('zh-CN'),
        access_url: 'https://nuxtPro.com',
        promo_code: 'NuxtPro2026WishYouBest',
      }
    }
  })

  console.log('Welcome email sent:', response)
}


