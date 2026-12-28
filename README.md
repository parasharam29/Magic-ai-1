# 🤖 Magic AI – AI-Powered Image Transformation Platform

\<p align="center">   \<strong>Transform your images into amazing AI-generated cartoon artwork!\</strong> \</p>

\<p align="center">   \<a href="[https://magic-ai-1.onrender.com/](https://magic-ai-1.onrender.com/)">\<strong>🚀 LIVE DEMO\</strong>\</a> ·   \<a href="[https://github.com/parasharam29/Magic-ai-1](https://github.com/parasharam29/Magic-ai-1)">\<strong>💻 GitHub Repository\</strong>\</a> \</p>

---

## 🌟 Project Overview

**Magic AI** is an AI-powered image transformation web application developed as part of the **Infosys Springboard Project**.

The platform allows users to transform ordinary images into creative cartoon-style artwork using AI technologies. It provides secure user authentication, a responsive interface, and a personalized dashboard where users can manage their image transformations.

The application is deployed on Render and uses Neon PostgreSQL for persistent cloud database storage.

## 🚀 Live Application

\<blockquote>
\*\*✨ Try Magic AI Online\*\*

🌐 **Live Website:** [https://magic-ai-1.onrender.com/](https://magic-ai-1.onrender.com/)

💻 **Source Code:** [https://github.com/parasharam29/Magic-ai-1](https://github.com/parasharam29/Magic-ai-1)

☁️ **Hosting:** Render

🗄️ **Database:** Neon PostgreSQL

\</blockquote>

## ✨ Key Features

- 🎨 **AI Image Transformation** – Convert uploaded images into creative cartoon artwork.
- 🖼️ **Multiple Artistic Styles** – Explore different creative transformation styles.
- 🔐 **Secure Authentication** – User registration, login, logout, and profile management.
- 👤 **Personalized Dashboard** – Manage your account and transformation activity.
- 📚 **Transformation History** – Save, retrieve, and delete previous transformations.
- ☁️ **Cloud Database** – Persistent data storage using Neon PostgreSQL.
- 📱 **Responsive Design** – Optimized for desktop and mobile devices.
- ⚡ **Modern User Interface** – Smooth navigation and interactive user experience.

## 🛠️ Technologies Used

| Category        | Technologies                 |
| --------------- | ---------------------------- |
| Frontend        | React.js, TypeScript         |
| Styling         | Tailwind CSS, CSS3           |
| Build Tool      | Vite                         |
| Backend         | Node.js, Express.js          |
| Database        | Neon PostgreSQL              |
| Authentication  | JWT, bcryptjs, Cookie Parser |
| AI Integration  | Google Gemini API            |
| Deployment      | Render                       |
| Version Control | Git, GitHub                  |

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
        +------+------+
        |             |
        v             v
   Gemini API     Neon PostgreSQL
   AI Processing   Cloud Database
        |             |
        +------+------+
               |
               v
       Transformed Image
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

**Note:** Obtain your Gemini API key from Google AI Studio and your PostgreSQL connection string from Neon. Never upload your `.env` file to GitHub.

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

Magic AI is deployed using **Render**, with **Neon PostgreSQL** providing cloud database services.

| Service          | Purpose                   |
| ---------------- | ------------------------- |
| Render           | Web application hosting   |
| Neon PostgreSQL  | Cloud database            |
| GitHub           | Source code management    |
| Google AI Studio | Gemini API key management |

**Deployment URL:** [https://magic-ai-1.onrender.com/](https://magic-ai-1.onrender.com/)

**Database:** Neon PostgreSQL

## 🎯 Learning Outcomes

- Developed a full-stack AI-powered web application.
- Gained practical experience with React.js and TypeScript.
- Implemented backend APIs using Node.js and Express.js.
- Integrated PostgreSQL cloud database services.
- Implemented user authentication and profile management.
- Learned database migration from SQLite to PostgreSQL.
- Deployed a full-stack application using Render.
- Managed source code and version control using Git and GitHub.
- Gained experience with environment variables and production configuration.

## 👨‍💻 Developer

**Parasharam Chakali**

B.Tech – Artificial Intelligence
G. Pullaiah College of Engineering and Technology

**Project:** Infosys Springboard – Magic AI

## 📄 License

This project was developed for educational purposes as part of the Infosys Springboard Program.

---

\<p align="center">
&#x20; ⭐ If you find this project interesting, please consider giving the repository a star!
\</p>

\<p align="center">
&#x20; \<strong>Built with ❤️ using AI and Modern Web Technologies\</strong>
\</p>
