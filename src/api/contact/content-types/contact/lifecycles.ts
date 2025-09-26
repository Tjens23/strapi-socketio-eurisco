export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'contact_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Contact created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'contact_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Contact updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'contact_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Contact deleted event emitted via Socket.IO');
    }
  }
};