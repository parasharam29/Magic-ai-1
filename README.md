# 🤖 Magic AI – AI-Powered Image Transformation Platform

## 🌟 Project Overview

**Magic AI** is an AI-powered image transformation web application developed as part of the **Infosys Springboard Project**.

The platform enables users to transform ordinary photographs into creative cartoon-style artwork using AI technologies. It provides user authentication, a responsive interface, and a personalized dashboard where users can manage their image transformations and saved history.

The application is deployed on Render, with Neon PostgreSQL providing persistent cloud database storage.

## 🚀 Live Application

- 🌐 **Live Website:** https://magic-ai-1.onrender.com/
- 💻 **Source Code:** https://github.com/parasharam29/Magic-ai-1
- ☁️ **Hosting Platform:** https://render.com/
- 🗄️ **Database:** https://neon.tech/

## ✨ Key Features

- 🎨 **AI Image Transformation** – Convert uploaded images into creative cartoon artwork.
- 🖼️ **Multiple Artistic Styles** – Explore different creative transformation styles.
- 🔐 **User Authentication** – User registration, login, logout, and profile management.
- 👤 **Personalized Dashboard** – Manage your account and transformation activity.
- 📚 **Transformation History** – Save, retrieve, and delete previous transformations.
- ☁️ **Cloud Database** – Persistent data storage using Neon PostgreSQL.
- 📱 **Responsive Design** – Optimized for desktop and mobile devices.
- ⚡ **Modern User Interface** – Smooth navigation and interactive user experience.

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS, CSS3 |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | Neon PostgreSQL |
| Authentication | JWT, bcryptjs |
| AI Integration | Google Gemini API |
| Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ Application Architecture

```text
                 USER
                   |
                   v
         React + TypeScript
              (Frontend)
                   |
                   v
            Express.js API
              (Backend)
                   |
          +--------+--------+
          |                 |
          v                 v
      Gemini API      Neon PostgreSQL
    AI Processing      Cloud Database
          |                 |
          +--------+--------+
                   |
                   v
          Image Transformations
             & User History
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/parasharam29/Magic-ai-1.git
```

### 2. Navigate to the Project

```bash
cd Magic-ai-1
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following variables:

```env
DATABASE_URL=your_neon_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

**Note:** Obtain your Gemini API key from https://aistudio.google.com/ and your PostgreSQL connection string from https://neon.tech/. Never upload your `.env` file to GitHub.

### 5. Run the Application

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### 6. Build for Production

```bash
npm run build
```

## ☁️ Cloud Deployment

Magic AI is deployed using **Render**, with **Neon PostgreSQL** providing persistent cloud database services.

| Service | Purpose |
|---|---|
| Render | Web application hosting |
| Neon PostgreSQL | Cloud database |
| GitHub | Source code management |
| Google AI Studio | Gemini API key management |

**Deployment URL:** https://magic-ai-1.onrender.com/

**Database:** Neon PostgreSQL

## 🎯 Learning Outcomes

- Developed a full-stack AI-powered web application.
- Gained practical experience with React.js and TypeScript.
- Implemented backend APIs using Node.js and Express.js.
- Integrated Google Gemini API for AI-powered image transformation.
- Integrated PostgreSQL cloud database services.
- Implemented user authentication and profile management.
- Performed database migration from SQLite to PostgreSQL.
- Deployed a full-stack application using Render.
- Managed source code and version control using Git and GitHub.
- Gained experience with environment variables and production configuration.

## 👨‍💻 Developer

**Parasharam Chakali**

B.Tech – Artificial Intelligence  
G. Pullaiah College of Engineering and Technology

**Project:** Infosys Springboard – Magic AI

- GitHub Profile: https://github.com/parasharam29
- Project Repository: https://github.com/parasharam29/Magic-ai-1
- Live Application: https://magic-ai-1.onrender.com/

## 📄 License

This project was developed for educational purposes as part of the Infosys Springboard Program.

---

⭐ **If you find this project interesting, please consider giving the repository a star!**

**Built with ❤️ using AI and Modern Web Technologies.**
