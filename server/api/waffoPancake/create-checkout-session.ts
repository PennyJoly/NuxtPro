import { WaffoPancake } from "@waffo/pancake-ts";

export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig()

    const client = new WaffoPancake({
      merchantId: config.waffoPancake.merchantId!,
      privateKey: config.waffoPancake.privateKey!,
    });

    const body = await readBody(event)
    const { productId,payType,referralCode } = body

  

    try {
      const session = await client.checkout.createSession({
        productId: productId,
        // productType: payType ,
        currency: "USD",
        metadata: {
          referralCode: referralCode || ''
        }
      });
  
      if (!session.checkoutUrl) {
        throw new Error('No URL returned from WaffoPancake')
      }

      console.log('waffo pancake response111....',session)
      let response = {
          code: 200,
          message: 'ok',
          data: {
            url: session.checkoutUrl,
            sessionId: session.sessionId,
          }
      }
      return response;
    } catch (error) {
      console.error('Error creating waffo pancake checkout session:', error)
      return createError({ statusCode: 500, message: 'Error creating checkout session' })
    }
  });
  