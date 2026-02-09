'use client';

import React, { useEffect, useState } from 'react';
import { Facebook, Instagram, Twitter, Loader2 } from 'lucide-react';

export default function FriendsPortfolio() {
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFriends() {
      try {
        // Mock data for demonstration
        setFriends([
          {
            id: 1,
            name: 'Alex Johnson',
            role: 'Lead Developer',
            bio: 'Passionate about building scalable web applications.',
            image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
            facebook_link: '#',
            instagram_link: '#',
            twitter_link: '#'
          },
          {
            id: 2,
            name: 'Sarah Chen',
            role: 'UI/UX Designer',
            bio: 'Creating beautiful and intuitive user experiences.',
            image_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
            facebook_link: '#',
            instagram_link: '#'
          },
          {
            id: 3,
            name: 'Mike Ross',
            role: 'Project Manager',
            bio: 'Ensuring projects are delivered on time and with quality.',
            image_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
            twitter_link: '#'
          }
        ]);
      } catch (error) {
        console.error('Error fetching friends:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchFriends();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">Meet Our Team</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We are a group of passionate individuals working together to create amazing things.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {friends.map((friend) => (
            <div 
              key={friend.id} 
              className="bg-white rounded-xl overflow-hidden shadow-lg transition-transform duration-300 hover:-translate-y-2"
            >
              <div className="relative h-72 w-full">
                <img
                  src={friend.image_url || '/placeholder-user.png'}
                  alt={friend.name}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="p-6 text-center">
                <h3 className="text-xl font-bold text-gray-800 mb-1">{friend.name}</h3>
                <p className="text-blue-600 font-medium mb-3">{friend.role}</p>
                <p className="text-gray-600 text-sm mb-6 line-clamp-3">
                  {friend.bio}
                </p>
                
                <div className="flex justify-center space-x-4">
                  {friend.facebook_link && (
                    <a href={friend.facebook_link} className="text-gray-400 hover:text-blue-600 transition-colors">
                      <Facebook size={20} />
                    </a>
                  )}
                  {friend.instagram_link && (
                    <a href={friend.instagram_link} className="text-gray-400 hover:text-pink-600 transition-colors">
                      <Instagram size={20} />
                    </a>
                  )}
                  {friend.twitter_link && (
                    <a href={friend.twitter_link} className="text-gray-400 hover:text-blue-400 transition-colors">
                      <Twitter size={20} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
