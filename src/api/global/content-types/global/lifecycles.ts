export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'global_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Global created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'global_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Global updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'global_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Global deleted event emitted via Socket.IO');
    }
  }
};