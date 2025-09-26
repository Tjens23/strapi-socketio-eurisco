import { Server } from 'socket.io';

declare global {
  namespace Strapi {
    interface Strapi {
      io?: Server;
    }
  }
}

declare module '@strapi/strapi' {
  export interface Strapi {
    io?: Server;
  }
}