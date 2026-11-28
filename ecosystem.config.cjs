module.exports = {
  apps: [
    {
      name: 'med-stack',
      script: 'bash',
      args: ['-c', 'docker compose up -d'],
      cwd: '/root',
      autorestart: false
    },
    {
      name: 'med-mcp',
      script: 'mcp-server/dist/index.js',
      cwd: '/root/Projects/Pro-Med-Google',
      env: {
        NODE_ENV: 'production',
        PORT: 8765
      },
      autorestart: true
    }
  ]
};