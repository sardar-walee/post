

## Mail & Delivery App (daim-post-app)

### Backend (email-service)
- Copy `.env` and add your values:
```
DB_HOST=localhost
DB_USER=Sardar
DB_PASS=Sardar1234ss
DB_NAME=daimdaim
DB_PORT=3306
PORT=4000
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=your_app_password
```
- Install & run
```
cd email-service
npm install
npm start
```

### Frontend (daim-post-app)
```
cd daim-post-app
npm install
# Optionally set API base: echo "VITE_API_BASE=https://daim-post.online" > .env
npm run dev
```
Open http://localhost:5173
