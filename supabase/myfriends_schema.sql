-- MYFRIENDS DIGITAL MUSEUM SCHEMA

-- 1. GROUPS (Circles of friends)
CREATE TABLE groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color_code TEXT DEFAULT '#3b82f6',
  icon_slug TEXT DEFAULT 'users',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. FRIENDS
CREATE TABLE friends (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  nickname TEXT,
  bio TEXT,
  birthday DATE,
  location TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  social_links JSONB DEFAULT '{}', -- { "instagram": "...", "twitter": "...", "telegram": "..." }
  closeness_level INTEGER DEFAULT 1 CHECK (closeness_level >= 1 AND closeness_level <= 5),
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. FRIEND_GROUPS (Many-to-Many)
CREATE TABLE friend_groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  friend_id UUID REFERENCES friends(id) ON DELETE CASCADE,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  UNIQUE(friend_id, group_id)
);

-- 4. MEMORIES (Events/Shared moments)
CREATE TABLE memories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  location TEXT,
  description TEXT,
  main_image_url TEXT,
  gallery_images TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. MEMORY_PARTICIPANTS (Linking friends to memories)
CREATE TABLE memory_participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  memory_id UUID REFERENCES memories(id) ON DELETE CASCADE,
  friend_id UUID REFERENCES friends(id) ON DELETE CASCADE,
  UNIQUE(memory_id, friend_id)
);

-- RLS POLICIES (Assuming owner-only write, public read for portfolio)
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE friend_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access" ON groups FOR SELECT USING (true);
CREATE POLICY "Public read access" ON friends FOR SELECT USING (true);
CREATE POLICY "Public read access" ON friend_groups FOR SELECT USING (true);
CREATE POLICY "Public read access" ON memories FOR SELECT USING (true);
CREATE POLICY "Public read access" ON memory_participants FOR SELECT USING (true);


