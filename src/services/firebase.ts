import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAlwIlTwAqwrINf1Hok-f5S8YBwnSPPKkk",
  authDomain: "homecareapp-2bf5e.firebaseapp.com",
  projectId: "homecareapp-2bf5e",
  storageBucket: "homecareapp-2bf5e.firebasestorage.app",
  messagingSenderId: "936699398617",
  appId: "1:936699398617:web:e14bed0e311232763071c8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
