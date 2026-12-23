import React from 'react';
import {Image, Share, TouchableOpacity} from 'react-native';
import tw from 'twrnc';
import {API_BASE_URL} from '../../store/rootApiSlice';

// Share button for a leader's profile (LeaderProfileScreen).
// Shares a link to the backend's public page (GET /api/app-link/leader/:id),
// which shows a preview card in WhatsApp etc. and opens this profile in the app
// (hahmobile://__/leader/<id>) - or the store if the app isn't installed.
// Deep-link handling lives in AppWrapper.jsx.
export const getLeaderShareUrl = leaderId =>
  `${API_BASE_URL}/api/app-link/leader/${leaderId}`;

const ShareLeaderButton = ({leader}) => {
  const handleShare = async () => {
    if (!leader?._id) return;
    const name = [leader.first_name, leader.last_name].filter(Boolean).join(' ');
    const heading = `Check out ${name || 'this leader'} on Heaven at Hand`;
    try {
      await Share.share({
        message: `${heading}\n${getLeaderShareUrl(leader._id)}`,
      });
    } catch (err) {
      console.error('Failed to share leader:', err.message);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleShare}
      disabled={!leader?._id}
      accessibilityRole="button"
      accessibilityLabel="Share"
      style={tw`w-10 h-7 border-[#0077B6] border-[1px] rounded-[8px] flex-row items-center justify-center`}>
      <Image
        source={require('../../assets/images/share2icon.png')}
        style={tw`w-4 h-4`}
      />
    </TouchableOpacity>
  );
};

export default ShareLeaderButton;
