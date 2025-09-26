export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'emergency-status_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Emergency Status created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'emergency-status_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Emergency Status updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'emergency-status_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Emergency Status deleted event emitted via Socket.IO');
    }
  }
};