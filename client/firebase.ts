// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAOtmx7xdDlbZvs61yocofl8rgYPlJi1EM",
  authDomain: "jarcomix.firebaseapp.com",
  projectId: "jarcomix",
  storageBucket: "jarcomix.firebasestorage.app",
  messagingSenderId: "307640649335",
  appId: "1:307640649335:web:63e8374500cd4d2f48e872"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
export const firestore = getFirestore(app);
