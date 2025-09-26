export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'runbook_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Runbook created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'runbook_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Runbook updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'runbook_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Runbook deleted event emitted via Socket.IO');
    }
  }
};