/**
 * runbook controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::runbook.runbook', ({ strapi }) => ({
  async find(ctx) {
    const { query } = ctx;

    // Add search functionality
    if (query.search) {
      const searchTerm = query.search as string;
      const results = await strapi.entityService.findMany('api::runbook.runbook', {
        filters: {
          $or: [
            { title: { $containsi: searchTerm } },
            { content: { $containsi: searchTerm } },
            { system: { $containsi: searchTerm } },
            { tags: { $containsi: searchTerm } }
          ],
          isActive: true
        },
        populate: ['relatedContacts'],
        sort: { updatedAt: 'desc' }
      });
      return results;
    }

    // Filter by category if specified
    if (query.category) {
      return await strapi.entityService.findMany('api::runbook.runbook', {
        filters: { category: query.category as "infrastructure" | "application" | "network" | "security" | "database" | "monitoring", isActive: true },
        populate: ['relatedContacts'],
        sort: { title: 'asc' }
      });
    }

    // Filter by system if specified
    if (query.system) {
      return await strapi.entityService.findMany('api::runbook.runbook', {
        filters: { system: { $containsi: query.system as string }, isActive: true },
        populate: ['relatedContacts'],
        sort: { title: 'asc' }
      });
    }

    return await strapi.entityService.findMany('api::runbook.runbook', {
      ...query,
      filters: {
        ...(query.filters && typeof query.filters === 'object' ? query.filters : {}),
        isActive: true
      },
      populate: ['relatedContacts'],
    });
  },

  async findBySystem(ctx) {
    const { system } = ctx.params;

    const runbooks = await strapi.entityService.findMany('api::runbook.runbook', {
      filters: { system: { $containsi: system }, isActive: true },
      populate: ['relatedContacts'],
      sort: { title: 'asc' }
    });

    return runbooks;
  }
}));
