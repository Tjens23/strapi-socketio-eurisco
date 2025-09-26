/**
 * contact controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::contact.contact', ({ strapi }) => ({
  async find(ctx) {
    const { query } = ctx;

    // Add search functionality
    if (query.search) {
      const searchTerm = query.search as string;
      const results = await strapi.entityService.findMany('api::contact.contact', {
        filters: {
          $or: [
            { name: { $containsi: searchTerm } },
            { role: { $containsi: searchTerm } },
            { department: { $containsi: searchTerm } }
          ]
        },
        sort: { priority: 'asc', name: 'asc' }
      });
      return results;
    }

    // Filter by contact type if specified
    if (query.contactType) {
      return await strapi.entityService.findMany('api::contact.contact', {
        filters: { contactType: query.contactType as "internal" | "external" | "vendor" | "emergency-service", isActive: true },
        sort: { priority: 'asc', name: 'asc' }
      });
    }

    return await strapi.entityService.findMany('api::contact.contact', {
      ...query,
      filters: {
        ...(query.filters && typeof query.filters === 'object' ? query.filters : {}),
        isActive: true
      },
      sort: { priority: 'asc', name: 'asc' }
    });
  },

  async findEmergencyContacts(ctx) {
    const emergencyContacts = await strapi.entityService.findMany('api::contact.contact', {
      filters: {
        $or: [
          { emergencyOnly: true },
          { availability: 'always' },
          { contactType: 'emergency-service' }
        ],
        isActive: true
      },
      sort: { priority: 'asc', name: 'asc' }
    });

    return emergencyContacts;
  }
}));
