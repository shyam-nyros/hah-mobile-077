import React from 'react';
import {Image, Share, TouchableOpacity} from 'react-native';
import tw from 'twrnc';
import {API_BASE_URL} from '../../store/rootApiSlice';

// Share button for a give project (GiveDetailsScreen's blue header, hence the
// white icon).
// Shares a link to the backend's public page (GET /api/app-link/give/:id),
// which shows a preview card in WhatsApp etc. and opens this project in the app
// (hahmobile://__/give/<id>) - or the store if the app isn't installed.
// Deep-link handling lives in AppWrapper.jsx.
export const getGiveShareUrl = giveProjectId =>
  `${API_BASE_URL}/api/app-link/give/${giveProjectId}`;

const ShareGiveButton = ({giveProject}) => {
  if (!giveProject?._id) return null;

  const handleShare = async () => {
    const title = giveProject.title?.trim();
    const hostName = giveProject.church?.name || giveProject.organization?.name;
    const heading = `Support ${
      title ? `"${title}"` : 'this project'
    }${hostName ? ` by ${hostName}` : ''} on Heaven at Hand`;
    try {
      await Share.share({
        message: `${heading}\n${getGiveShareUrl(giveProject._id)}`,
      });
    } catch (err) {
      console.error('Failed to share give project:', err.message);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleShare}
      accessibilityRole="button"
      accessibilityLabel="Share"
      style={tw`px-4 py-3`}>
      <Image
        source={require('../../assets/images/shareicon.png')}
        style={tw`w-6 h-6`}
      />
    </TouchableOpacity>
  );
};

export default ShareGiveButton;
