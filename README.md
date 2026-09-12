EduGen

EduGen is a web-based education application built with Vite and
Firebase. It uses Firebase Authentication and Cloud Firestore for
application access and cloud-based data storage.

🚀 Tech Stack

Frontend: Vite

Language: JavaScript

Backend / Cloud: Firebase

Authentication: Firebase Anonymous Authentication

Database: Cloud Firestore

Configuration: Environment variables

✨ Key Features

Modern Vite-based web application

Firebase Anonymous Authentication

Cloud Firestore integration

Application-specific data isolation using VITE_APP_ID

Environment-based Firebase configuration

Firebase initialization with initializeAuth()

⚙️ Environment Configuration

Create a .env file in the project root:

VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_APP_ID=your_app_id

Never commit real secrets or private environment files to a public
repository.

🛠️ Installation

git clone <your-repository-url>
cd EduGen
npm install

Configure your .env file, then start the development server:

npm run dev

🔥 Firebase Setup

EduGen uses:

Firebase Authentication for anonymous sign-in.

Cloud Firestore for application data.

VITE_APP_ID / getAppId() for application data isolation.

Before running the project, enable the required Firebase services in
your Firebase project.

📦 Production Build

npm run build
npm run preview

🔐 Security

Keep sensitive environment configuration out of version control.

Configure Firestore Security Rules before production deployment.

Limit database access according to the application's authentication
requirements.

🧪 Development Checklist

Install npm dependencies.

Configure Firebase environment variables.

Enable Anonymous Authentication.

Enable Cloud Firestore.

Configure VITE_APP_ID.

Run npm run dev.

📌 Project Information

Project: EduGen
Architecture: Vite + Firebase
Authentication: Firebase Anonymous Authentication
Database: Cloud Firestore

👨‍💻 Author

Developed as an educational web application project using modern web
technologies.
