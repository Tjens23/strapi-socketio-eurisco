/**
 * procedure controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::procedure.procedure', ({ strapi }) => ({
  async find(ctx) {
    const { query } = ctx;

    // Add search functionality
    if (query.search) {
      const searchTerm = query.search as string;
      const results = await strapi.entityService.findMany('api::procedure.procedure', {
        filters: {
          $or: [
            { title: { $containsi: searchTerm } },
            { content: { $containsi: searchTerm } },
            { tags: { $containsi: searchTerm } }
          ]
        },
        populate: ['contactPersons'],
        sort: { priority: 'desc', updatedAt: 'desc' }
      });
      return results;
    }

    // Filter by category if specified
    if (query.category) {
      return await strapi.entityService.findMany('api::procedure.procedure', {
        filters: { category: query.category as "normal-drift" | "skaerpet" | "noeddrift", isActive: true },
        populate: ['contactPersons'],
        sort: { priority: 'desc', updatedAt: 'desc' }
      });
    }

    return await strapi.entityService.findMany('api::procedure.procedure', {
      ...query,
      populate: ['contactPersons'],
    });
  },

  async findByCategory(ctx) {
    const { category } = ctx.params;

    const procedures = await strapi.entityService.findMany('api::procedure.procedure', {
      filters: { category, isActive: true },
      populate: ['contactPersons'],
      sort: { priority: 'desc', title: 'asc' }
    });

    return procedures;
  }
}));
