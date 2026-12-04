
const firebaseConfig = {
  apiKey:"AIzaSyADRv5BaPVohj61Dc0pvPhc8RdoM-BiNGw",
  authDomain: "astra-safety-network.firebaseapp.com",
  projectId: "astra-safety-network",
  storageBucket: "astra-safety-network.firebasestorage.app",
  messagingSenderId: "484545262401",
  appId: "1:484545262401:web:18aaa760dd1f4945af67c0",
  measurementId: "G-4N2383LTGG"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Connect Firestore
window.db = firebase.firestore();
window.auth = firebase.auth();

console.log("ASTRA Firebase connected!");
console.log("ASTRA Authentication connected!");