# 🚀 CosmoX

A full-stack space exploration web app built with **Node.js, Express.js and MongoDB**. Explore planets and space missions, browse a gallery, take a quiz, and save your favorites after signing in.

**Live Demo:** https://cosmox-qcey.onrender.com/pages/index.html
## Screenshots

![Home](home.png)
![Dashboard](dashboard.png)
![Planets](planets.png)
![Missions](missions.png)
## Features

**Explore**
- Planets and missions pages with detailed information and images
- Planet and mission detail pages
- Gallery with a popup image viewer
- Space quiz

**User accounts**
- Sign up, login and logout
- Add and remove favorites (login required)
- Personal dashboard and exploration history
- Profile edit
- Password reset via email

**User experience**
- Toast notifications and loading spinner
- Custom 404 page
- Mobile responsive design

## Security

- JWT authentication
- Input validation
- Rate limiting
- Secrets stored in environment variables (never committed)

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Authentication | JWT |
| Email | Nodemailer |

## Project Structure

```
CosmoX/
├── backend/
│   └── server.js        # Express server
├── frontend/
│   ├── pages/           # HTML pages
│   ├── css/             # Stylesheets
│   └── js/              # Client-side scripts
└── assets/
    └── images/          # Images
```

## Run Locally

**1. Clone and install**

```bash
git clone https://github.com/muna-luna/CosmoX.git
cd CosmoX/backend
npm install
```

**2. Create a `.env` file inside `backend/`** (use your own values)

```env
MONGO_URI=your_mongodb_connection_string
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
JWT_SECRET=your_secret_key
```

**3. Start the server**

```bash
node server.js
```

**4. Open in browser**

```
http://localhost:3000/pages/index.html
```

## Author

GitHub: [@muna-luna](https://github.com/muna-luna)
