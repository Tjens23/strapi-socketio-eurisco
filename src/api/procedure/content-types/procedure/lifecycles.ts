export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'procedure_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Procedure created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'procedure_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Procedure updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'procedure_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Procedure deleted event emitted via Socket.IO');
    }
  }
};