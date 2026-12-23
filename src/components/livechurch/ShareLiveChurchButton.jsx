import React from 'react';
import {Image, Share, TouchableOpacity} from 'react-native';
import tw from 'twrnc';
import {API_BASE_URL} from '../../store/rootApiSlice';

// Share button for a live church (LiveChurchDetailsScreen).
// Shares a link to the backend's public page (GET /api/app-link/live-church/:id),
// which shows a preview card in WhatsApp etc. and opens this live church in the
// app (hahmobile://__/live-church/<id>/<churchId>) - or the store if the app
// isn't installed. Deep-link handling lives in AppWrapper.jsx.
export const getLiveChurchShareUrl = liveChurchId =>
  `${API_BASE_URL}/api/app-link/live-church/${liveChurchId}`;

const ShareLiveChurchButton = ({liveChurch, hostName}) => {
  if (!liveChurch?._id) return null;

  const handleShare = async () => {
    const title = liveChurch.title?.trim();
    const heading = `Join ${hostName || 'this church'} live on Heaven at Hand${
      title ? `: "${title}"` : ''
    }`;
    try {
      await Share.share({
        message: `${heading}\n${getLiveChurchShareUrl(liveChurch._id)}`,
      });
    } catch (err) {
      console.error('Failed to share live church:', err.message);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleShare}
      accessibilityRole="button"
      accessibilityLabel="Share"
      style={tw`w-10 h-7 mr-2 border-[#0077B6] border-[1px] rounded-[8px] flex-row items-center justify-center`}>
      <Image
        source={require('../../assets/images/share2icon.png')}
        style={tw`w-4 h-4`}
      />
    </TouchableOpacity>
  );
};

export default ShareLiveChurchButton;
