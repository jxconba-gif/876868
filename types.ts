
export interface Comment {
  id: string;
  userName: string;
  userAvatar: string;
  text: string;
  time: string;
}

export interface CommunityMessage {
  id: string;
  userName: string;
  userAvatar: string;
  text: string;
  time: string;
  color: string;
}

export interface Pet {
  id: string;
  name: string;
  breed: string;
  age: string;
  gender: 'male' | 'female';
  location: string;
  distance: string;
  images: string[];
  tags: string[];
  description: string;
  shelterName: string;
  shelterAvatar: string;
  publishedTime: string;
  healthStatus: string[];
  coordinates: { lat: number; lng: number };
  comments?: Comment[];
  views: number;
}

export type CategoryType = 'dog' | 'cat' | 'rabbit' | 'all';
