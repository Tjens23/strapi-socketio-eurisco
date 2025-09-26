export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'document_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Document created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'document_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Document updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'document_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Document deleted event emitted via Socket.IO');
    }
  }
};