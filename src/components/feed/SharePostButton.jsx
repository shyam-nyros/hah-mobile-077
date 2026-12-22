import React from 'react';
import {Image, Share, TouchableOpacity} from 'react-native';
import tw from 'twrnc';
import {API_BASE_URL} from '../../store/rootApiSlice';

// Share button for a single Fellowship post (feed card + post details).
// Shares a link to the backend's public post page (GET /api/app-link/post/:id),
// which shows a preview card in WhatsApp etc. and opens this post in the app
// (hahmobile://__/post/<id>) - or the store for the receiver's platform if the
// app isn't installed. Deep-link handling lives in AppWrapper.jsx.
//
// The leader profile still uses ShareAppInSocialLinks (store links only).
export const getPostShareUrl = postId =>
  `${API_BASE_URL}/api/app-link/post/${postId}`;

const SharePostButton = ({postId, title}) => {
  const handleShare = async () => {
    if (!postId) return;
    const shareUrl = getPostShareUrl(postId);
    const heading = title?.trim()
      ? `Check out this post on Heaven at Hand: "${title.trim()}"`
      : 'Check out this post on Heaven at Hand';
    try {
      await Share.share({message: `${heading}\n${shareUrl}`});
    } catch (err) {
      console.error('Failed to share post:', err.message);
    }
  };

  return (
    <TouchableOpacity onPress={handleShare} disabled={!postId}>
      <Image
        source={require('../../assets/images/shareicon.png')}
        style={tw`w-6 h-6 mx-2 my-1`}
      />
    </TouchableOpacity>
  );
};

export default SharePostButton;
