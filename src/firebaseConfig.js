import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, updateDoc, query, where, getDocs } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Demo Firebase configuration (for development only)
// In production, you would use your own Firebase project credentials
const firebaseConfig = {
  apiKey: "demo-api-key-for-development",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project",
  storageBucket: "demo-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:demo-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

// Mock authentication functions for demo
export const signInWithGoogle = async () => {
  // Mock Google sign-in for demo
  const mockUser = {
    uid: 'demo-user-id',
    email: 'demo@example.com',
    displayName: 'Demo User',
    photoURL: null
  };
  return { user: mockUser };
};

export const signUpWithEmail = async (email, password) => {
  try {
    // In a real implementation, this would use Firebase's createUserWithEmailAndPassword
    // For now, we'll use localStorage to persist user data
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
      const error = new Error('User already exists with this email');
      error.code = 'auth/email-already-in-use';
      throw error;
    }
    
    // Create new user
    const newUser = {
      uid: 'user-' + Date.now(),
      email: email,
      password: password, // In a real app, this would be hashed
      displayName: email.split('@')[0],
      role: 'user',
      createdAt: new Date().toISOString()
    };
    
    // Save to localStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Also create a user profile
    await createUserProfile(newUser.uid, {
      email: newUser.email,
      displayName: newUser.displayName,
      role: newUser.role
    });
    
    const loggedInUser = {
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
      role: newUser.role
    };
    
    // Store the logged-in user in localStorage
    localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
    
    return { user: loggedInUser };
  } catch (error) {
    throw error;
  }
};

export const signInWithEmail = async (email, password) => {
  // Check for admin user
  if (email === 'mavadmin@gmail.com') {
    // Verify password for admin user
    if (password === 'admin123') { // Replace with your actual admin password
      const adminUser = {
        uid: 'admin-user-id',
        email: email,
        displayName: 'Admin User',
        role: 'admin'
      };
      
      // Store the logged-in user in localStorage
      localStorage.setItem('currentUser', JSON.stringify(adminUser));
      
      return { user: adminUser };
    } else {
      // Wrong password for admin
      const error = new Error('Incorrect password');
      error.code = 'auth/wrong-password';
      throw error;
    }
  }
  
  // For other users, use Firebase authentication
  try {
    // In a real implementation, this would use Firebase's signInWithEmailAndPassword
    // For now, we'll simulate it with localStorage to persist user data
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email);
    
    if (!user) {
      const error = new Error('No user found with this email');
      error.code = 'auth/user-not-found';
      throw error;
    }
    
    if (user.password !== password) {
      const error = new Error('Incorrect password');
      error.code = 'auth/wrong-password';
      throw error;
    }
    
    const loggedInUser = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || email.split('@')[0],
      role: user.role || 'user'
    };
    
    // Store the logged-in user in localStorage
    localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
    
    return { user: loggedInUser };
  } catch (error) {
    throw error;
  }
};

export const logout = async () => {
  // Mock logout for demo
  localStorage.removeItem('currentUser');
  console.log('Mock logout successful');
};

export const onAuthStateChange = (callback) => {
  // Check if there's a logged-in user in localStorage
  const currentUser = localStorage.getItem('currentUser');
  
  setTimeout(() => {
    if (currentUser) {
      // If there's a stored user, return it
      callback(JSON.parse(currentUser));
    } else {
      // No logged-in user
      callback(null);
    }
  }, 100);
  
  // Return unsubscribe function
  return () => {};
};

// Mock Firestore functions for demo
export const createUserProfile = async (uid, userData) => {
  console.log('Mock: Creating user profile', { uid, userData });
  // Store in localStorage for demo with user ID as key
  const profileData = {
    ...userData,
    id: uid,
    createdAt: new Date().toISOString(),
    role: userData.email?.includes('admin') ? 'admin' : 'user',
    points: 0,
    badges: [],
    progress: {
      assessmentsCompleted: 0,
      skillsAssessed: 0,
      videosCompleted: 0,
      hackathonsJoined: 0
    }
  };
  
  localStorage.setItem(`userProfile_${uid}`, JSON.stringify(profileData));
  
  // Also add to allUsers if not already there
  const allUsers = await getAllUsers();
  if (!allUsers.some(user => user.id === uid)) {
    await addUser({
      id: uid,
      displayName: userData.displayName || userData.email?.split('@')[0] || 'User',
      email: userData.email,
      role: profileData.role,
      points: 0,
      createdAt: new Date().toISOString()
    });
  }
  
  return profileData;
};

export const getUserProfile = async (uid) => {
  console.log('Mock: Getting user profile', uid);
  
  // Try to get user-specific profile
  const profile = localStorage.getItem(`userProfile_${uid}`);
  if (profile) {
    return JSON.parse(profile);
  }
  
  // If no user-specific profile, check if user exists in allUsers
  const allUsers = await getAllUsers();
  const user = allUsers.find(u => u.id === uid);
  
  if (user) {
    // Create a basic profile based on user data
    const basicProfile = {
      id: uid,
      displayName: user.displayName,
      email: user.email,
      role: user.role || 'user',
      points: user.points || 0,
      createdAt: user.createdAt || new Date().toISOString(),
      badges: [],
      progress: {
        assessmentsCompleted: 0,
        skillsAssessed: 0,
        videosCompleted: 0,
        hackathonsJoined: 0
      }
    };
    
    // Save this basic profile
    localStorage.setItem(`userProfile_${uid}`, JSON.stringify(basicProfile));
    return basicProfile;
  }
  
  // Fallback to legacy storage
  const legacyProfile = localStorage.getItem('userProfile');
  return legacyProfile ? JSON.parse(legacyProfile) : null;
};

export const updateUserProfile = async (uid, updates) => {
  console.log('Mock: Updating user profile', { uid, updates });
  
  // Get current profile
  const profile = localStorage.getItem(`userProfile_${uid}`);
  const currentProfile = profile ? JSON.parse(profile) : {};
  
  // Update profile
  const updatedProfile = { ...currentProfile, ...updates, updatedAt: new Date().toISOString() };
  localStorage.setItem(`userProfile_${uid}`, JSON.stringify(updatedProfile));
  
  // Also update in allUsers if displayName or email changed
  if (updates.displayName || updates.email) {
    const allUsers = await getAllUsers();
    const updatedUsers = allUsers.map(user => {
      if (user.id === uid) {
        return { 
          ...user, 
          displayName: updates.displayName || user.displayName,
          email: updates.email || user.email,
          points: updates.points !== undefined ? updates.points : user.points
        };
      }
      return user;
    });
    
    localStorage.setItem('allUsers', JSON.stringify(updatedUsers));
  }
  
  return updatedProfile;
};

export const uploadResume = async (file, uid) => {
  console.log('Mock: Uploading resume', { file, uid });
  // Return mock URL for demo
  return 'https://example.com/mock-resume-url';
};

export const getAllUsers = async () => {
  console.log('Mock: Getting all users');
  
  // Get stored users from localStorage or use defaults
  const storedUsers = localStorage.getItem('allUsers');
  if (storedUsers) {
    return JSON.parse(storedUsers);
  }
  
  // Create default mock users if none exist
  const defaultUsers = [
    { 
      id: 'user1', 
      displayName: 'John Doe', 
      email: 'john@example.com', 
      role: 'user', 
      points: 150,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days ago
    },
    { 
      id: 'user2', 
      displayName: 'Jane Smith', 
      email: 'jane@example.com', 
      role: 'user', 
      points: 200,
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() // 14 days ago
    },
    { 
      id: 'user3', 
      displayName: 'Bob Johnson', 
      email: 'bob@example.com', 
      role: 'user', 
      points: 75,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
    },
    { 
      id: 'admin1', 
      displayName: 'Admin User', 
      email: 'admin@demo.com', 
      role: 'admin', 
      points: 500,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days ago
    }
  ];
  
  // Store default users in localStorage
  localStorage.setItem('allUsers', JSON.stringify(defaultUsers));
  
  return defaultUsers;
};

// Function to add a new user
export const addUser = async (userData) => {
  console.log('Mock: Adding new user', userData);
  
  // Get current users
  const users = await getAllUsers();
  
  // Create new user with ID and timestamp
  const newUser = {
    ...userData,
    id: 'user' + (Date.now().toString()),
    createdAt: new Date().toISOString(),
    role: userData.role || 'user',
    points: userData.points || 0
  };
  
  // Add to users array
  users.push(newUser);
  
  // Save updated users
  localStorage.setItem('allUsers', JSON.stringify(users));
  
  return newUser;
};

// Function to delete a user
export const deleteUser = async (userId) => {
  console.log('Mock: Deleting user', userId);
  
  // Get current users
  const users = await getAllUsers();
  
  // Filter out the user to delete
  const updatedUsers = users.filter(user => user.id !== userId);
  
  // Save updated users
  localStorage.setItem('allUsers', JSON.stringify(updatedUsers));
  
  // Clean up user data from localStorage
  localStorage.removeItem(`resumeUploaded_${userId}`);
  localStorage.removeItem(`extractedSkills_${userId}`);
  localStorage.removeItem(`assessmentResults_${userId}`);
  localStorage.removeItem(`completedVideos_${userId}`);
  
  return { success: true };
};

export const createHackathon = async (hackathonData) => {
  console.log('Mock: Creating hackathon', hackathonData);
  // Store in localStorage for demo
  const hackathons = JSON.parse(localStorage.getItem('hackathons') || '[]');
  const newHackathon = {
    id: 'hackathon-' + Date.now(),
    ...hackathonData,
    createdAt: new Date().toISOString(),
    participants: [],
    submissions: []
  };
  hackathons.push(newHackathon);
  localStorage.setItem('hackathons', JSON.stringify(hackathons));
  return newHackathon;
};

export const getHackathons = async () => {
  console.log('Mock: Getting hackathons');
  // Return mock hackathons for demo
  const stored = localStorage.getItem('hackathons');
  if (stored) {
    return JSON.parse(stored);
  }
  
  // Return default mock hackathons
  return [
    {
      id: 'hackathon-1',
      title: 'AI Coding Challenge',
      description: 'Build an AI-powered coding assistant',
      startDate: '2024-01-15',
      endDate: '2024-01-30',
      participants: ['user1', 'user2'],
      submissions: []
    },
    {
      id: 'hackathon-2',
      title: 'Web Development Sprint',
      description: 'Create a modern web application',
      startDate: '2024-02-01',
      endDate: '2024-02-15',
      participants: ['user1'],
      submissions: []
    }
  ];
};

export default app;
