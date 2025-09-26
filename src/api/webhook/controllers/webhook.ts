import { processWebhookPayload } from '../../../utils/webhook';

export default {
  async notify(ctx: any) {
    try {
      const { body } = ctx.request;
      
      // Log the webhook payload
      strapi.log.info('Webhook received:', JSON.stringify(body, null, 2));
      
      // Process the webhook using utility function
      const result = processWebhookPayload(body);
      
      // Return success response
      ctx.body = result;
      ctx.status = 200;
      
    } catch (error) {
      strapi.log.error('Webhook processing error:', error);
      ctx.body = {
        status: 'error',
        message: 'Webhook processing failed',
        error: error.message
      };
      ctx.status = 500;
    }
  },
};