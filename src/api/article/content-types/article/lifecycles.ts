export default {
  async afterCreate(event: any) {
    const { result } = event;
    
    // Emit the new article data via Socket.IO
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'article_created',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Article created event emitted via Socket.IO');
    }
  },

  async afterUpdate(event: any) {
    const { result } = event;
    
    // Emit the updated article data via Socket.IO
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'article_updated',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Article updated event emitted via Socket.IO');
    }
  },

  async afterDelete(event: any) {
    const { result } = event;
    
    // Emit the deleted article data via Socket.IO
    if ((strapi as any).io) {
      (strapi as any).io.emit('data', {
        type: 'article_deleted',
        data: result,
        timestamp: new Date().toISOString()
      });
      strapi.log.info('Article deleted event emitted via Socket.IO');
    }
  }
};