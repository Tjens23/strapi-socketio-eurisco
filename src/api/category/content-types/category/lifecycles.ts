export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'category_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Category created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'category_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Category updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'category_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Category deleted event emitted via Socket.IO');
    }
  }
};