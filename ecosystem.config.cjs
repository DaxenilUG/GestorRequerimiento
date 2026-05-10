module.exports = {
  apps: [
    {
      name: "gestor-backend",
      cwd: "./backend-GestorRequerimiento",
      script: "src/index.js",
      interpreter: "node",
      env: {
        NODE_ENV: "production"
      },
      watch: false,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 3000,
      out_file: "./logs/backend-out.log",
      error_file: "./logs/backend-error.log",
      merge_logs: true
    },
    {
      name: "gestor-frontend",
      cwd: "./frontend-GestorRequerimiento",
      script: "npm",
      args: "run start:prod",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      },
      watch: false,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 3000,
      out_file: "./logs/frontend-out.log",
      error_file: "./logs/frontend-error.log",
      merge_logs: true
    }
  ]
};
