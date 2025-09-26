/**
 * Webhook utility functions
 */

export interface WebhookPayload {
  event: string;
  model: string;
  entry: any;
  user?: any;
  timestamp: string;
}

export const webhookEvents = {
  ENTRY_CREATE: 'entry.create',
  ENTRY_UPDATE: 'entry.update',
  ENTRY_DELETE: 'entry.delete',
  ENTRY_PUBLISH: 'entry.publish',
  ENTRY_UNPUBLISH: 'entry.unpublish',
} as const;

export const emitWebhookEvent = (event: string, model: string, entry: any, user?: any) => {
  if ((strapi as any).io) {
    const payload: WebhookPayload = {
      event,
      model,
      entry,
      user,
      timestamp: new Date().toISOString()
    };
    
    (strapi as any).io.emit('webhook', payload);
    strapi.log.info(`Webhook event '${event}' on '${model}' emitted via Socket.IO`);
  }
};

export const processWebhookPayload = (body: any) => {
  const { event, model, entry } = body;
  
  // Log the webhook
  strapi.log.info(`Webhook received: ${event} for ${model} (ID: ${entry?.id})`);
  
  // Emit to Socket.IO clients
  emitWebhookEvent(event, model, entry);
  
  return {
    status: 'success',
    message: 'Webhook processed successfully',
    timestamp: new Date().toISOString()
  };
};