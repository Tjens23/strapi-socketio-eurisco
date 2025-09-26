export default {
  routes: [
    {
      method: 'POST',
      path: '/notify',
      handler: 'webhook.notify',
      config: {
        auth: false, // Set to true if you want authentication
        policies: [],
        middlewares: [],
      },
    },
  ],
};