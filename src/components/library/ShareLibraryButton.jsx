import React from 'react';
import {Image, Share, TouchableOpacity} from 'react-native';
import tw from 'twrnc';
import {API_BASE_URL} from '../../store/rootApiSlice';

// Share button for a library item (book / podcast / video details screens).
// Shares a link to the backend's public page (GET /api/app-link/library/:id),
// which shows a preview card in WhatsApp etc. and opens this item in the app
// (hahmobile://__/library/<type>/<id>) - or the store if the app isn't
// installed. Deep-link handling lives in AppWrapper.jsx.
//
// Only "global" items can be shared; church/organization-only ones render
// nothing.
const TYPE_LABELS = {ebook: 'book', audio: 'podcast', video: 'video'};

export const getLibraryShareUrl = libraryId =>
  `${API_BASE_URL}/api/app-link/library/${libraryId}`;

const ShareLibraryButton = ({library}) => {
  if (!library?._id || library.visibility_type !== 'global') return null;

  const handleShare = async () => {
    const label = TYPE_LABELS[library.type] || 'item';
    const title = library.title?.trim();
    const heading = `Check out this ${label} on Heaven at Hand${
      title ? `: "${title}"` : ''
    }`;
    try {
      await Share.share({
        message: `${heading}\n${getLibraryShareUrl(library._id)}`,
      });
    } catch (err) {
      console.error('Failed to share library item:', err.message);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleShare}
      accessibilityRole="button"
      accessibilityLabel="Share"
      style={tw`ml-2 p-2 border border-[#0077B6] rounded-3 justify-center items-center`}>
      <Image
        source={require('../../assets/images/shareicon.png')}
        // the icon file is white (made for the dark feed cards)
        style={[tw`h-5 w-5`, {tintColor: '#0077B6'}]}
      />
    </TouchableOpacity>
  );
};

export default ShareLibraryButton;
