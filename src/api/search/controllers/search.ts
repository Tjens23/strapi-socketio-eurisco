/**
 * search controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::search.search', ({ strapi }) => ({
  async globalSearch(ctx) {
    const { query } = ctx.request.query;
    const searchTerm = query as string;

    if (!searchTerm) {
      return ctx.badRequest('Search query is required');
    }

    const searchResults = {
      procedures: [],
      contacts: [],
      runbooks: [],
      documents: [],
      total: 0
    };

    try {
      // Search procedures
      const procedures = await strapi.entityService.findMany('api::procedure.procedure', {
        filters: {
          $or: [
            { title: { $containsi: searchTerm } },
            { content: { $containsi: searchTerm } },
            { tags: { $containsi: searchTerm } }
          ],
          isActive: true
        },
        populate: ['contactPersons'],
        limit: 10
      });

      // Search contacts
      const contacts = await strapi.entityService.findMany('api::contact.contact', {
        filters: {
          $or: [
            { name: { $containsi: searchTerm } },
            { role: { $containsi: searchTerm } },
            { department: { $containsi: searchTerm } }
          ],
          isActive: true
        },
        limit: 10
      });

      // Search runbooks
      const runbooks = await strapi.entityService.findMany('api::runbook.runbook', {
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
        limit: 10
      });

      // Search documents
      const documents = await strapi.entityService.findMany('api::document.document', {
        filters: {
          $or: [
            { title: { $containsi: searchTerm } },
            { content: { $containsi: searchTerm } },
            { tags: { $containsi: searchTerm } }
          ],
          isActive: true
        },
        populate: ['attachments'],
        limit: 10
      });

      searchResults.procedures = procedures || [];
      searchResults.contacts = contacts || [];
      searchResults.runbooks = runbooks || [];
      searchResults.documents = documents || [];
      searchResults.total =
        searchResults.procedures.length +
        searchResults.contacts.length +
        searchResults.runbooks.length +
        searchResults.documents.length;

      return searchResults;

    } catch (error) {
      return ctx.internalServerError('Search failed');
    }
  },

  async quickSearch(ctx) {
    const { query, type } = ctx.request.query;
    const searchTerm = query as string;
    const searchType = type as string;

    if (!searchTerm) {
      return ctx.badRequest('Search query is required');
    }

    if (!searchType || !['procedures', 'contacts', 'runbooks', 'documents'].includes(searchType)) {
      return ctx.badRequest('Valid search type is required');
    }

    try {
      let results = [];

      switch (searchType) {
        case 'procedures':
          results = await strapi.entityService.findMany('api::procedure.procedure', {
            filters: {
              $or: [
                { title: { $containsi: searchTerm } },
                { tags: { $containsi: searchTerm } }
              ],
              isActive: true
            },
            fields: ['title', 'slug', 'category', 'priority'],
            limit: 5
          });
          break;

        case 'contacts':
          results = await strapi.entityService.findMany('api::contact.contact', {
            filters: {
              $or: [
                { name: { $containsi: searchTerm } },
                { role: { $containsi: searchTerm } }
              ],
              isActive: true
            },
            fields: ['name', 'role', 'primaryPhone', 'email'],
            limit: 5
          });
          break;

        case 'runbooks':
          results = await strapi.entityService.findMany('api::runbook.runbook', {
            filters: {
              $or: [
                { title: { $containsi: searchTerm } },
                { system: { $containsi: searchTerm } }
              ],
              isActive: true
            },
            fields: ['title', 'slug', 'system', 'category'],
            limit: 5
          });
          break;

        case 'documents':
          results = await strapi.entityService.findMany('api::document.document', {
            filters: {
              $or: [
                { title: { $containsi: searchTerm } },
                { tags: { $containsi: searchTerm } }
              ],
              isActive: true
            },
            fields: ['title', 'slug', 'section', 'documentType'],
            limit: 5
          });
          break;
      }

      return results;

    } catch (error) {
      return ctx.internalServerError('Quick search failed');
    }
  }
}));
