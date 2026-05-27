import { initializeApp } from 'firebase/app';
import { initializeAuth, browserLocalPersistence } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA6rx2urIlMrMv1JRR4MM8RVQJ-7zxkS9k",
  authDomain: "cotacao-moedas-3f2b0.firebaseapp.com",
  projectId: "cotacao-moedas-3f2b0",
  storageBucket: "cotacao-moedas-3f2b0.appspot.com",
  messagingSenderId: "1036829705298",
  appId: "1:1036829705298:web:bda18d6e3cdaec0c978b7a"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: browserLocalPersistence
});

export { auth };