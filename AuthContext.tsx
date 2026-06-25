
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { UserProfile, AppNotification } from '../types';
import { ADMIN_EMAIL } from '../constants';
import { firebaseApi, objectToArray, auth, googleProvider } from '../services/firebaseService'; 
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup,
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail 
} from 'firebase/auth';

interface AuthContextType {
  user: UserProfile | null;
  isAdmin: boolean;
  allUsers: UserProfile[];
  login: (email: string, password?: string) => Promise<{ success: boolean, message?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean, message?: string }>;
  register: (email: string, password: string, username: string) => Promise<{ success: boolean, message: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean, message: string }>;
  logout: () => void;
  updateProfile: (name: string, bio: string, avatar: string, banner?: string) => Promise<void>;
  followUser: (targetEmail: string) => Promise<void>;
  unfollowUser: (targetEmail: string) => Promise<void>;
  getFollowers: (email: string) => UserProfile[]; 
  getFollowing: (email: string) => UserProfile[]; 
  getUserByEmail: (email: string) => UserProfile | undefined;
  markNotificationsRead: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: React.PropsWithChildren) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const pollingRef = useRef<any>(null);

  const sanitizeEmail = (email: string) => email.replace(/\./g, ',');

  const fetchAllUsers = async () => {
    const data = await firebaseApi.get('/users');
    const usersList = objectToArray<UserProfile>(data);
    setAllUsers(usersList);
    return usersList;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && firebaseUser.email) {
        await fetchAllUsers();
        const key = sanitizeEmail(firebaseUser.email);
        const dbUser = await firebaseApi.get(`/users/${key}`);
        
        if (dbUser) {
          setUser({ ...dbUser, isLoggedIn: true, email: firebaseUser.email });
          localStorage.setItem('myify_session_email', firebaseUser.email);
        } else {
             const newUser: UserProfile = {
                username: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                email: firebaseUser.email,
                bio: "Hello, I'm using Myify!",
                avatar: firebaseUser.photoURL || "images/user_logo.png",
                banner: "",
                isLoggedIn: true,
                followers: [],
                following: [],
                notifications: []
            };
            await firebaseApi.put(`/users/${key}`, newUser);
            setUser(newUser);
        }
      } else {
        setUser(null);
        localStorage.removeItem('myify_session_email');
      }
    });

    pollingRef.current = setInterval(() => {
        refreshUserData();
    }, 5000); 

    return () => {
        unsubscribe();
        if (pollingRef.current) clearInterval(pollingRef.current);
    }
  }, []);

  const refreshUserData = async () => {
     const users = await fetchAllUsers();
     if (user) {
         const updatedSelf = users.find(u => u.email === user.email);
         if (updatedSelf) {
             if (JSON.stringify(updatedSelf) !== JSON.stringify(user)) {
                setUser({ ...updatedSelf, isLoggedIn: true });
             }
         }
     }
  };

  const getUserByEmail = (email: string): UserProfile | undefined => {
      return allUsers.find(u => u.email === email);
  };

  const login = async (email: string, password?: string) => {
    try {
        if (!password) return { success: false, message: "Password is required" };
        await signInWithEmailAndPassword(auth, email, password);
        return { success: true };
    } catch (error: any) {
        let msg = "Login failed.";
        if (error.code === 'auth/user-not-found') msg = "No account found with this email.";
        if (error.code === 'auth/wrong-password') msg = "Incorrect password.";
        if (error.code === 'auth/invalid-email') msg = "Invalid email address.";
        if (error.code === 'auth/too-many-requests') msg = "Too many failed attempts. Try again later.";
        return { success: false, message: msg };
    }
  };

  const loginWithGoogle = async () => {
      try {
          await signInWithPopup(auth, googleProvider);
          return { success: true };
      } catch (error: any) {
          return { success: false, message: error.message };
      }
  };

  const register = async (email: string, password: string, username: string) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        const newUser: UserProfile = {
          username,
          email: firebaseUser.email!,
          bio: "Hello, I'm a music lover!",
          avatar: "images/user_logo.png",
          banner: "",
          isLoggedIn: true,
          followers: [],
          following: [],
          notifications: []
        };

        const key = sanitizeEmail(email);
        await firebaseApi.put(`/users/${key}`, newUser);
        
        await fetchAllUsers();
        setUser(newUser);
        return { success: true, message: "Account created successfully." };
    } catch (error: any) {
        let msg = "Registration failed.";
        if (error.code === 'auth/email-already-in-use') msg = "Email is already in use.";
        if (error.code === 'auth/weak-password') msg = "Password should be at least 6 characters.";
        return { success: false, message: msg };
    }
  };

  const resetPassword = async (email: string) => {
    try {
        await sendPasswordResetEmail(auth, email);
        return { success: true, message: "Password reset link sent to your email." };
    } catch (error: any) {
        let msg = "Failed to send reset email.";
        if (error.code === 'auth/user-not-found') msg = "No account found with this email.";
        if (error.code === 'auth/invalid-email') msg = "Please enter a valid email address.";
        return { success: false, message: msg };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    localStorage.removeItem('myify_session_email');
  };

  const updateProfile = async (name: string, bio: string, avatar: string, banner?: string) => {
    if (user) {
      const updatedUser = { ...user, username: name, bio, avatar, banner: banner || user.banner };
      setUser(updatedUser);
      
      const key = sanitizeEmail(user.email);
      await firebaseApi.patch(`/users/${key}`, { username: name, bio, avatar, banner: banner || user.banner });
      
      setAllUsers(prev => prev.map(u => u.email === user.email ? updatedUser : u));
    }
  };

  const followUser = async (targetEmail: string) => {
    if (!user || user.email === targetEmail) return;

    const currentUserKey = sanitizeEmail(user.email);
    const targetUserKey = sanitizeEmail(targetEmail);

    const updatedUser = { ...user, following: [...(user.following || []), targetEmail] };
    setUser(updatedUser);

    const myFollowing = [...(user.following || [])];
    if (!myFollowing.includes(targetEmail)) {
        myFollowing.push(targetEmail);
        await firebaseApi.patch(`/users/${currentUserKey}`, { following: myFollowing });
    }

    const targetUser = allUsers.find(u => u.email === targetEmail);
    if (targetUser) {
        const theirFollowers = [...(targetUser.followers || [])];
        if (!theirFollowers.includes(user.email)) {
            theirFollowers.push(user.email);
            await firebaseApi.patch(`/users/${targetUserKey}`, { followers: theirFollowers });

            const notif: AppNotification = {
                id: Date.now().toString(),
                type: 'follow',
                followerName: user.username,
                followerEmail: user.email,
                followerAvatar: user.avatar,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                read: false
            };
            
            const currentNotifs = targetUser.notifications || [];
            await firebaseApi.patch(`/users/${targetUserKey}`, { notifications: [notif, ...currentNotifs] });
        }
    }
    refreshUserData();
  };

  const unfollowUser = async (targetEmail: string) => {
    if (!user) return;
    const currentUserKey = sanitizeEmail(user.email);
    const targetUserKey = sanitizeEmail(targetEmail);
    
    const myFollowing = (user.following || []).filter(e => e !== targetEmail);
    await firebaseApi.patch(`/users/${currentUserKey}`, { following: myFollowing });
    setUser({ ...user, following: myFollowing });

    const targetUser = allUsers.find(u => u.email === targetEmail);
    if (targetUser) {
        const theirFollowers = (targetUser.followers || []).filter(e => e !== user.email);
        await firebaseApi.patch(`/users/${targetUserKey}`, { followers: theirFollowers });
    }
    refreshUserData();
  };

  const getFollowers = (email: string): UserProfile[] => {
    const targetUser = allUsers.find(u => u.email === email);
    if (!targetUser || !targetUser.followers) return [];
    return allUsers.filter(u => targetUser.followers.includes(u.email));
  };

  const getFollowing = (email: string): UserProfile[] => {
    const targetUser = allUsers.find(u => u.email === email);
    if (!targetUser || !targetUser.following) return [];
    return allUsers.filter(u => targetUser.following.includes(u.email));
  };

  const markNotificationsRead = async () => {
    if (!user) return;
    const key = sanitizeEmail(user.email);
    if (user.notifications) {
      const updatedNotifs = user.notifications.map(n => ({...n, read: true}));
      setUser({ ...user, notifications: updatedNotifs }); 
      await firebaseApi.patch(`/users/${key}`, { notifications: updatedNotifs });
    }
  };

  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <AuthContext.Provider value={{ 
      user, isAdmin, allUsers, login, loginWithGoogle, logout, updateProfile, register, resetPassword,
      followUser, unfollowUser, getFollowers, getFollowing, markNotificationsRead, getUserByEmail, refreshUserData
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
