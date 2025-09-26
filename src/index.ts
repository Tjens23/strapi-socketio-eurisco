import type { Core } from '@strapi/strapi';
import { Server } from 'socket.io';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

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
  },
};
