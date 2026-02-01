
import { supabase } from '../supabaseClient';
import { Pet, CommunityMessage, Comment, CategoryType } from '../types';

const BUCKET_NAME = 'pet-images';

// Helper to map DB Pet to Frontend Pet
const mapPetFromDB = (data: any): Pet => ({
    id: data.id,
    name: data.name,
    breed: data.breed,
    age: data.age,
    gender: data.gender,
    location: data.location,
    distance: data.distance || '0 km', // Default or calc
    images: data.images || [],
    tags: data.tags || [],
    description: data.description,
    shelterName: data.shelter_name,
    shelterAvatar: data.shelter_avatar,
    publishedTime: data.published_time, // Should format this relative time if needed
    healthStatus: data.health_status || [],
    coordinates: data.coordinates || { lat: 39.9, lng: 116.4 },
    comments: data.comments ? data.comments.map(mapCommentFromDB) : [],
    views: data.views,
    // category is not in interface but in DB, ignored or if needed add to interface
});

const mapCommentFromDB = (data: any): Comment => ({
    id: data.id,
    userName: data.user_name,
    userAvatar: data.user_avatar,
    text: data.text,
    time: data.created_at, // Needs formatting
});

const mapMessageFromDB = (data: any): CommunityMessage => ({
    id: data.id,
    userName: data.user_name,
    userAvatar: data.user_avatar,
    text: data.text,
    time: data.created_at, // Needs formatting
    color: data.color,
});

export const api = {
    // --- Pets ---
    async getPets(category: CategoryType = 'all') {
        let query = supabase
            .from('pets')
            .select('*, comments(*)');

        if (category !== 'all') {
            query = query.eq('category', category);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        return data.map(mapPetFromDB);
    },

    async createPet(pet: Omit<Pet, 'id' | 'views' | 'publishedTime' | 'distance'> & { category: CategoryType }, images: File[]) {
        // 1. Upload images
        const imageUrls: string[] = [];

        for (const image of images) {
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
            const { data, error } = await supabase.storage
                .from(BUCKET_NAME)
                .upload(fileName, image);

            if (error) throw error;

            const { data: publicUrlData } = supabase.storage
                .from(BUCKET_NAME)
                .getPublicUrl(fileName);

            imageUrls.push(publicUrlData.publicUrl);
        }

        // 2. Insert pet record
        const { data, error } = await supabase
            .from('pets')
            .insert([{
                name: pet.name,
                breed: pet.breed,
                age: pet.age,
                gender: pet.gender,
                location: pet.location,
                distance: '0.5 km', // Mock distance
                images: imageUrls,
                tags: pet.tags,
                description: pet.description,
                shelter_name: pet.shelterName,
                shelter_avatar: pet.shelterAvatar,
                published_time: new Date().toISOString(),
                health_status: pet.healthStatus,
                coordinates: pet.coordinates,
                views: 0,
                category: pet.category
            }])
            .select()
            .single();

        if (error) throw error;
        return mapPetFromDB(data);
    },

    async getPetDetails(id: string) {
        const { data, error } = await supabase
            .from('pets')
            .select('*, comments(*)')
            .eq('id', id)
            .single();

        if (error) throw error;
        return mapPetFromDB(data);
    },

    // --- Comments ---
    async addComment(petId: string, comment: Omit<Comment, 'id' | 'time'>) {
        const { data, error } = await supabase
            .from('comments')
            .insert([{
                pet_id: petId,
                user_name: comment.userName,
                user_avatar: comment.userAvatar,
                text: comment.text,
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;
        return mapCommentFromDB(data);
    },

    // --- Community Messages ---
    async getMessages() {
        const { data, error } = await supabase
            .from('community_messages')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;
        return data.map(mapMessageFromDB);
    },

    async createMessage(message: Omit<CommunityMessage, 'id' | 'time'>) {
        const { data, error } = await supabase
            .from('community_messages')
            .insert([{
                user_name: message.userName,
                user_avatar: message.userAvatar,
                text: message.text,
                color: message.color,
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;
        return mapMessageFromDB(data);
    }
};
