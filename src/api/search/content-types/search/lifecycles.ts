export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'search_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Search created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'search_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Search updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'search_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Search deleted event emitted via Socket.IO');
    }
  }
};