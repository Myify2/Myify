
export interface Track {
  id?: string; // Unique ID for deletion/management
  firebaseKey?: string; // Key from Firebase Realtime DB
  title: string;
  artist: string;
  src: string;
  cover: string;
  likes: number;
  uploaderName?: string;
  uploaderEmail?: string;
  uploaderAvatar?: string;
  description?: string;
  uploadDate?: string;
}

export interface Playlist {
  id: string;
  name: string;
  desc: string;
  cover: string;
  tracks: Track[];
}

export interface AppNotification {
  id: string;
  type: 'upload' | 'follow';
  uploaderName?: string; // For upload notifications
  followerName?: string; // For follow notifications
  followerEmail?: string; // For linking to profile
  followerAvatar?: string; // For follow notifications
  songName?: string;
  time: string;
  trackId?: string; // To play the song (optional for follow)
  read: boolean;
}

export interface UserProfile {
  username: string;
  email: string;
  bio: string;
  avatar: string;
  banner?: string; // New banner field
  isLoggedIn: boolean;
  password?: string;
  followers: string[]; // List of emails
  following: string[]; // List of emails
  notifications: AppNotification[];
}
