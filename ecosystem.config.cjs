module.exports = {
  apps: [
    {
      name: 'office-hours-app',
      script: 'OHForm.js', // Change this to your main application file
      watch: true, // Enable file watching and automatic restarts
      log_file: '/var/log/pm2/office-hours-app.log', // Single log file for both stdout and stderr
      error_file: '/var/log/pm2/office-hours-app-error.log', // Separate log file for errors
      out_file: '/var/log/pm2/office-hours-app-out.log', // Separate log file for output
      merge_logs: true, // Merge stderr and stdout
      log_date_format: 'YYYY-MM-DD HH:mm Z', // Date format for logs
      max_size: '10M', // Maximum log file size before rotation
      retain: '30', // Number of rotated files to retain
      env: {
        NODE_ENV: 'development'
      },
      env_production: {
        NODE_ENV: 'production'
      }
    }
  ]
};
