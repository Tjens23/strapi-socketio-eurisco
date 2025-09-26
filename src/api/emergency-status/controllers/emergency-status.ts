/**
 * emergency-status controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::emergency-status.emergency-status', ({ strapi }) => ({
  async find(ctx) {
    const entity = await strapi.entityService.findMany('api::emergency-status.emergency-status', {
      populate: '*',
    });

    return entity;
  },

  async update(ctx) {
    const { id } = ctx.params;
    const { data } = ctx.request.body;

    // Auto-set lastUpdated timestamp
    data.lastUpdated = new Date().toISOString();

    const entity = await strapi.entityService.update('api::emergency-status.emergency-status', id, {
      data,
      populate: '*',
    });

    return entity;
  },

  async getCurrentStatus(ctx) {
    const entity = await strapi.entityService.findMany('api::emergency-status.emergency-status');

    return {
      status: entity?.currentStatus || 'normal-drift',
      message: entity?.statusMessage || '',
      lastUpdated: entity?.lastUpdated,
      bannerColor: entity?.bannerColor || 'green'
    };
  }
}));
