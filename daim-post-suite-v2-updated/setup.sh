#!/bin/bash

# تحديث النظام
sudo apt update && sudo apt upgrade -y

# تثبيت الأدوات
sudo apt install -y curl git ufw nginx mysql-server

# تثبيت Node.js LTS
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs

# تثبيت PM2
sudo npm install -g pm2

# إعداد الجدار الناري
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# تثبيت Certbot
sudo apt install -y certbot python3-certbot-nginx

# دخول لمجلد المشروع
cd /var/www/daim-post-suite-v2/email-service

# تثبيت الحزم
npm install

# تشغيل PM2
pm2 start index.js --name daim-post
pm2 save
pm2 startup

# إعداد Nginx
cat <<EOL | sudo tee /etc/nginx/sites-available/daim-post
server {
    server_name daim-post.online www.daim-post.online;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOL

sudo ln -s /etc/nginx/sites-available/daim-post /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx

# تفعيل SSL
sudo certbot --nginx -d daim-post.online -d www.daim-post.online
