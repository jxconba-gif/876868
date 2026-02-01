-- Create tables

-- Pets Table
CREATE TABLE public.pets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    breed TEXT NOT NULL,
    age TEXT NOT NULL,
    gender TEXT CHECK (gender IN ('male', 'female')),
    location TEXT NOT NULL,
    distance TEXT, -- This might need to be calculated dynamically in a real app, keeping as static text for now to match frontend
    images TEXT[] DEFAULT '{}',
    tags TEXT[] DEFAULT '{}',
    description TEXT,
    shelter_name TEXT,
    shelter_avatar TEXT,
    published_time TIMESTAMPTZ DEFAULT NOW(),
    health_status TEXT[] DEFAULT '{}',
    coordinates JSONB, -- storing {lat, lng}
    views INTEGER DEFAULT 0,
    category TEXT CHECK (category IN ('dog', 'cat', 'rabbit', 'other')) DEFAULT 'dog',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comments Table
CREATE TABLE public.comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    pet_id UUID REFERENCES public.pets(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL,
    user_avatar TEXT,
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Community Messages Table
CREATE TABLE public.community_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_name TEXT NOT NULL,
    user_avatar TEXT,
    text TEXT NOT NULL,
    color TEXT DEFAULT 'bg-blue-50',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;

-- Create Policies (Public Read/Write for Demo purposes)
-- In a production app, you would restrict Write access to authenticated users.

-- Pets
CREATE POLICY "Enable read access for all users" ON public.pets FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON public.pets FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON public.pets FOR UPDATE USING (true);

-- Comments
CREATE POLICY "Enable read access for all users" ON public.comments FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON public.comments FOR INSERT WITH CHECK (true);

-- Community Messages
CREATE POLICY "Enable read access for all users" ON public.community_messages FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON public.community_messages FOR INSERT WITH CHECK (true);

-- Storage Bucket for Pet Images
INSERT INTO storage.buckets (id, name, public) VALUES ('pet-images', 'pet-images', true);

-- Storage Policies
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING ( bucket_id = 'pet-images' );
CREATE POLICY "Public Upload" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'pet-images' );
