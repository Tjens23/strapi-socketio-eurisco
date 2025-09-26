/**
 * document controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::document.document', ({ strapi }) => ({
  async find(ctx) {
    const { query } = ctx;

    // Add search functionality
    if (query.search) {
      const searchTerm = query.search as string;
      const results = await strapi.entityService.findMany('api::document.document', {
        filters: {
          $or: [
            { title: { $containsi: searchTerm } },
            { content: { $containsi: searchTerm } },
            { tags: { $containsi: searchTerm } }
          ],
          isActive: true
        },
        populate: ['attachments'],
        sort: { priority: 'desc', updatedAt: 'desc' }
      });
      return results;
    }

    // Filter by section if specified
    if (query.section) {
      return await strapi.entityService.findMany('api::document.document', {
        filters: { section: query.section as "normal-drift" | "skaerpet" | "noeddrift" | "kontakt" | "general", isActive: true },
        populate: ['attachments'],
        sort: { priority: 'desc', title: 'asc' }
      });
    }

    // Filter by document type if specified
    if (query.documentType) {
      return await strapi.entityService.findMany('api::document.document', {
        filters: { documentType: query.documentType as "policy" | "guide" | "reference" | "template" | "form", isActive: true },
        populate: ['attachments'],
        sort: { title: 'asc' }
      });
    }

    return await strapi.entityService.findMany('api::document.document', {
      ...query,
      filters: {
        ...(query.filters && typeof query.filters === 'object' ? query.filters : {}),
        isActive: true
      },
      populate: ['attachments'],
    });
  },

  async findBySection(ctx) {
    const { section } = ctx.params;

    const documents = await strapi.entityService.findMany('api::document.document', {
      filters: { section, isActive: true },
      populate: ['attachments'],
      sort: { priority: 'desc', title: 'asc' }
    });

    return documents;
  },

  async findExpiring(ctx) {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const expiringDocs = await strapi.entityService.findMany('api::document.document', {
      filters: {
        expiryDate: { $lte: thirtyDaysFromNow },
        isActive: true
      },
      populate: ['attachments'],
      sort: { expiryDate: 'asc' }
    });

    return expiringDocs;
  }
}));
