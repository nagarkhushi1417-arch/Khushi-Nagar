module.exports = {
  apps: [
    {
      name: 'leadsparks-web',
      script: './server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        HOST: '0.0.0.0',
        PORT: process.env.PORT || 3000,
      },
    },
  ],
};
