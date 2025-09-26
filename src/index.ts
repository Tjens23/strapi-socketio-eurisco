import type { Core } from '@strapi/strapi';
import { Server } from 'socket.io';
import DatabaseEventListener from './utils/database-listener';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register({ strapi }: { strapi: Core.Strapi }) {
    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      strapi.log.info('SIGTERM received, cleaning up database listener...');
      if ((strapi as any).dbListener) {
        (strapi as any).dbListener.cleanup();
      }
    });

    process.on('SIGINT', () => {
      strapi.log.info('SIGINT received, cleaning up database listener...');
      if ((strapi as any).dbListener) {
        (strapi as any).dbListener.cleanup();
      }
    });
  },

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const httpServer = strapi.server.httpServer;
    if (httpServer) {
      const io = new Server(httpServer, {
        cors: {
          origin: '*',
        },
      });
      (strapi as any).io = io;
      io.on('connection', (socket: any) => {
        strapi.log.info('Socket.IO client connected: ' + socket.id);
      });
    } else {
      strapi.log.warn('Socket.IO not initialized: httpServer not found');
    }

    // Set up webhook programmatically
    try {
      const webhookStore = strapi.store({ type: 'core', name: 'webhook' });
      const webhookData = await webhookStore.get({ key: 'webhooks' });
      const existingWebhooks: any[] = Array.isArray(webhookData) ? webhookData : [];
      
      // Check if our webhook already exists
      const webhookUrl = `${process.env.HOST || 'http://localhost'}:${process.env.PORT || 1337}/api/notify`;
      const webhookExists = existingWebhooks.some((webhook: any) => webhook.url === webhookUrl);
      
      if (!webhookExists) {
        const newWebhook = {
          name: 'Content Events Webhook',
          url: webhookUrl,
          headers: {
            'Content-Type': 'application/json',
          },
          events: [
            'entry.create',
            'entry.update', 
            'entry.delete',
            'entry.publish',
            'entry.unpublish'
          ],
          enabled: true,
        };
        
        existingWebhooks.push(newWebhook);
        await webhookStore.set({ key: 'webhooks', value: existingWebhooks });
        strapi.log.info('Webhook configured successfully:', webhookUrl);
      } else {
        strapi.log.info('Webhook already exists:', webhookUrl);
      }
    } catch (error) {
      strapi.log.error('Error configuring webhook:', error);
    }

    // Initialize Database Event Listener
    try {
      const dbListener = new DatabaseEventListener();
      (strapi as any).dbListener = dbListener;
      
      // Setup database event listener after a short delay to ensure DB is ready
      setTimeout(() => {
        dbListener.setupEventListener();
      }, 2000);
      
      strapi.log.info('Database event listener initialization scheduled');
    } catch (error) {
      strapi.log.error('Error initializing database event listener:', error);
    }
  },
};
