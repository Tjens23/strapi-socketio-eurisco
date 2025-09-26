export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'author_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Author created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'author_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Author updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'author_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Author deleted event emitted via Socket.IO');
    }
  }
};