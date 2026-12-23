import {NavigationContainer, useNavigation} from '@react-navigation/native';
import RootStack from './src/navigation/RootStack';
import {useSelector} from 'react-redux';
import Sticky from './src/components/player/Sticky';
import {useEffect, useRef} from 'react';
import TrackPlayer from 'react-native-track-player';
import FloatingChatIcon from './src/components/ministryassistant/ministryicon';
import ActivityTracker from './src/components/ActivityTracker';
import {startPage} from './src/utils/userActivity';
import {Linking} from 'react-native';

// Shared Fellowship post deep link: hahmobile://__/post/<24-char post id>
// (sent by the backend's /api/app-link/post/:postId page - see SharePostButton.jsx)
const POST_DEEP_LINK_REGEX = /^hahmobile:\/\/__\/post\/([a-f0-9]{24})(?:[/?#]|$)/i;
const getPostIdFromUrl = url => {
  if (!url) return null;
  const match = String(url).match(POST_DEEP_LINK_REGEX);
  return match ? match[1] : null;
};

// Shared library item deep link: hahmobile://__/library/<type>/<24-char item id>
// (sent by the backend's /api/app-link/library/:libraryId page - see ShareLibraryButton.jsx)
const LIBRARY_DEEP_LINK_REGEX =
  /^hahmobile:\/\/__\/library\/(ebook|audio|video)\/([a-f0-9]{24})(?:[/?#]|$)/i;
const LIBRARY_SCREENS = {
  ebook: 'BookDetails',
  audio: 'PodcastDetails',
  video: 'VideoDetails',
};

// Shared leader profile deep link: hahmobile://__/leader/<24-char leader id>
// (sent by the backend's /api/app-link/leader/:leaderId page - see ShareLeaderButton.jsx)
const LEADER_DEEP_LINK_REGEX =
  /^hahmobile:\/\/__\/leader\/([a-f0-9]{24})(?:[/?#]|$)/i;

// Shared live church deep link: hahmobile://__/live-church/<live church id>/<church or organization id>
// (sent by the backend's /api/app-link/live-church/:liveChurchId page - see ShareLiveChurchButton.jsx)
const LIVE_CHURCH_DEEP_LINK_REGEX =
  /^hahmobile:\/\/__\/live-church\/([a-f0-9]{24})(?:\/([a-f0-9]{24}))?(?:[/?#]|$)/i;

// Shared give project deep link: hahmobile://__/give/<24-char project id>
// (sent by the backend's /api/app-link/give/:giveProjectId page - see ShareGiveButton.jsx)
const GIVE_DEEP_LINK_REGEX =
  /^hahmobile:\/\/__\/give\/([a-f0-9]{24})(?:[/?#]|$)/i;

// The AppStack screen a shared link points to, or null for any other URL
const getSharedLinkTarget = url => {
  const postId = getPostIdFromUrl(url);
  if (postId) return {screen: 'PostDetails', params: {postId}};
  const leaderMatch = url ? String(url).match(LEADER_DEEP_LINK_REGEX) : null;
  if (leaderMatch) {
    return {screen: 'LeaderProfile', params: {leaderId: leaderMatch[1]}};
  }
  const liveMatch = url ? String(url).match(LIVE_CHURCH_DEEP_LINK_REGEX) : null;
  if (liveMatch) {
    return {
      screen: 'LiveChurchDetails',
      params: {liveChurchId: liveMatch[1], churchId: liveMatch[2]},
    };
  }
  const giveMatch = url ? String(url).match(GIVE_DEEP_LINK_REGEX) : null;
  if (giveMatch) {
    return {screen: 'GiveDetails', params: {giveProjectId: giveMatch[1]}};
  }
  const match = url ? String(url).match(LIBRARY_DEEP_LINK_REGEX) : null;
  if (!match) return null;
  return {
    screen: LIBRARY_SCREENS[match[1].toLowerCase()],
    params: {libraryItemId: match[2]},
  };
};
// Firebase email-link (deep link) login is not used in the app right now -
// its imports and handler below are commented out. The hahmobile://__/auth/action
// deep link itself stays registered (AndroidManifest.xml / Info.plist): the
// backend's /api/app-link/open page uses it to open the app from emails.
// import {useDispatch} from 'react-redux';
// import {Linking} from 'react-native';
// import {login, userIntro} from './src/features/auth/authSlice';
// import {useFirebaseEmailLinkAuthAPIMutation} from './src/features/auth/authApiSlice';
// import {
  //  readPendingFirebaseEmail,
  //  clearPendingFirebaseEmail,
// } from './src/utils/firebaseEmailLinkStorage';
// import {showToast} from './src/utils/toast/showToast';

// Navigators every screen sits in - not part of a screen's tracked path
const WRAPPER_ROUTES = ['App', 'Auth', 'Main'];
// Routes that only hold a nested navigator. React Navigation reports them as
// the current screen for a moment before their first inner screen exists,
// which would log an empty view - so they're skipped and the inner screen
// ("Fellowship/Feed") is tracked instead.
const CONTAINER_ROUTES = [...WRAPPER_ROUTES, 'Onboard', 'Fellowship', 'LiveActivitiesDetails'];

// "Fellowship/Feed" for a screen inside a nested navigator (the Fellowship and
// Live Activity screens each have a "Feed" tab), otherwise just the route name
const screenPath = (rootState, routeName) => {
  const names = [];
  let state = rootState;
  while (state?.routes) {
    const route = state.routes[state.index ?? 0];
    if (!WRAPPER_ROUTES.includes(route.name)) names.push(route.name);
    state = route.state;
  }
  if (names[names.length - 1] !== routeName) return routeName;
  return names.slice(-2).join('/');
};

const AppWrapper = () => {
  // const dispatch = useDispatch();
  // const [firebaseEmailLinkAuthAPI] = useFirebaseEmailLinkAuthAPIMutation();
  // const linkHandlingRef = useRef(false);
  const navigationRef = useRef();

  const {
    isLoggedIn,
    showStickyPlayer,
    showFloatingChatIcon,
    showMinistryIcon,
  } = useSelector(state => state.auth);

  useEffect(() => {
    setupPlayer();
  }, []);

  const setupPlayer = async () => {
    await TrackPlayer.setupPlayer();
  };

  // Email-link login - disabled, see the note at the top of this file.
  // // Helper to extract oobCode from URL
  // const extractOobCode = url => {
  //   if (!url) return null;
  //   console.log('[AppWrapper] Extracting oobCode from URL:', url);
  //   const match = url.match(/[?&]oobCode=([^&]+)/);
  //   const code = match ? decodeURIComponent(match[1]) : null;
  //   console.log(
  //     '[AppWrapper] Extracted oobCode:',
  //     code ? code.substring(0, 20) + '...' : 'null',
  //   );
  //   return code;
  // };

  // // Global Firebase email link handler
  // const handleFirebaseEmailLink = async url => {
  //   console.log('[AppWrapper] ========================================');
  //   console.log('[AppWrapper] handleFirebaseEmailLink called');
  //   console.log('[AppWrapper] URL:', url);

  //   if (!url || !url.includes('oobCode')) {
  //     console.log('[AppWrapper] URL does not contain oobCode - ignoring');
  //     return;
  //   }

  //   if (linkHandlingRef.current) {
  //     console.log('[AppWrapper] Already processing a link - aborting');
  //     return;
  //   }

  //   linkHandlingRef.current = true;

  //   try {
  //     console.log('[AppWrapper] Reading pending email from AsyncStorage...');
  //     const pendingPayload = await readPendingFirebaseEmail();
  //     const pendingEmail = pendingPayload?.email;
  //     console.log('[AppWrapper] Pending email:', pendingEmail);
  //     console.log(
  //       '[AppWrapper] Pending payload:',
  //       JSON.stringify(pendingPayload),
  //     );

  //     if (!pendingEmail) {
  //       console.log('[AppWrapper] No pending email - showing error');
  //       showToast(
  //         'error',
  //         'Could not match this link to an email. Please try signing in again on this device.',
  //       );
  //       return;
  //     }

  //     const oobCode = extractOobCode(url);
  //     if (!oobCode) {
  //       console.log('[AppWrapper] No oobCode found in URL');
  //       showToast('error', 'Invalid sign-in link.');
  //       return;
  //     }

  //     console.log('[AppWrapper] Building request body...');
  //     const body = {
  //       oobCode,
  //       email: pendingEmail, // Required by backend for Firebase verification
  //     };
  //     if (pendingPayload?.first_name) {
  //       body.first_name = pendingPayload.first_name;
  //     }
  //     if (pendingPayload?.last_name) {
  //       body.last_name = pendingPayload.last_name;
  //     }
  //     console.log(
  //       '[AppWrapper] Request body:',
  //       JSON.stringify({
  //         ...body,
  //         oobCode: body.oobCode?.substring(0, 20) + '...',
  //       }),
  //     );

  //     console.log('[AppWrapper] Calling backend API...');
  //     let response;
  //     let lastError;
  //     for (let attempt = 1; attempt <= 3; attempt++) {
  //       try {
  //         console.log(`[AppWrapper] API attempt ${attempt}/3`);
  //         response = await firebaseEmailLinkAuthAPI(body).unwrap();
  //         lastError = null;
  //         break;
  //       } catch (err) {
  //         lastError = err;
  //         const isNetworkError =
  //           err?.status === 'FETCH_ERROR' ||
  //           err?.error?.includes?.('Network request failed');
  //         if (isNetworkError && attempt < 3) {
  //           const delay = attempt * 1500;
  //           console.log(
  //             `[AppWrapper] Network error on attempt ${attempt}, retrying in ${delay}ms...`,
  //           );
  //           await new Promise(resolve => setTimeout(resolve, delay));
  //         } else {
  //           throw err;
  //         }
  //       }
  //     }
  //     if (lastError) throw lastError;
  //     console.log('[AppWrapper] API response received');
  //     console.log('[AppWrapper] Response keys:', Object.keys(response || {}));
  //     console.log('[AppWrapper] Has token:', !!response?.token);
  //     console.log(
  //       '[AppWrapper] Registration completed:',
  //       response?.registration_completed,
  //     );

  //     if (response?.registration_completed) {
  //       console.log('[AppWrapper] New user - dispatching userIntro()');
  //       dispatch(userIntro());
  //     }

  //     console.log('[AppWrapper] Dispatching login() with token');
  //     dispatch(login({token: response?.token}));

  //     console.log('[AppWrapper] Clearing pending email from AsyncStorage...');
  //     await clearPendingFirebaseEmail();
  //     console.log('[AppWrapper] Pending email cleared');

  //     showToast('success', 'You are now signed in.');
  //     console.log('[AppWrapper] ✅ Firebase email link authentication SUCCESS');
  //   } catch (error) {
  //     console.error(
  //       '[AppWrapper] ❌ Firebase email link authentication ERROR:',
  //       error,
  //     );
  //     console.error('[AppWrapper] Error type:', typeof error);
  //     console.error('[AppWrapper] Error message:', error?.message);
  //     console.error('[AppWrapper] Error data:', error?.data);

  //     let errorMessage = 'Failed to sign in with this link.';
  //     if (error?.data?.msg) {
  //       errorMessage = error.data.msg;
  //     } else if (error?.message) {
  //       errorMessage = error.message;
  //     }

  //     showToast('error', errorMessage);
  //   } finally {
  //     linkHandlingRef.current = false;
  //     console.log('[AppWrapper] Link processing complete');
  //     console.log('[AppWrapper] ========================================');
  //   }
  // };

  // // Set up deep link listeners
  // useEffect(() => {
  //   console.log('[AppWrapper] Setting up deep link listeners...');

  //   // Handle app opened from closed state
  //   const handleInitialUrl = async () => {
  //     console.log('[AppWrapper] Checking for initial URL...');
  //     const initialUrl = await Linking.getInitialURL();
  //     console.log('[AppWrapper] Initial URL:', initialUrl);
  //     if (initialUrl) {
  //       // Small delay to allow iOS network stack to initialize on cold start
  //       await new Promise(resolve => setTimeout(resolve, 800));
  //       await handleFirebaseEmailLink(initialUrl);
  //     }
  //   };

  //   // Handle app opened from background state
  //   const subscription = Linking.addEventListener('url', ({url}) => {
  //     console.log('[AppWrapper] Deep link received:', url);
  //     handleFirebaseEmailLink(url);
  //   });

  //   handleInitialUrl();

  //   return () => {
  //     console.log('[AppWrapper] Cleaning up deep link listeners');
  //     subscription.remove();
  //   };
  // }, []);

  // Shared content deep links (post, library, leader, live church, give). The target is held until the navigator is
  // ready AND the user is logged in (the details screens live in the logged-in
  // AppStack), so a link tapped while logged out opens right after login.
  const pendingLinkRef = useRef(null);
  const navReadyRef = useRef(false);
  const isLoggedInRef = useRef(isLoggedIn);
  isLoggedInRef.current = isLoggedIn;

  const openPendingLink = () => {
    const target = pendingLinkRef.current;
    if (!target || !navReadyRef.current || !isLoggedInRef.current) return;
    if (!navigationRef.current?.isReady?.()) return;
    pendingLinkRef.current = null;
    navigationRef.current.navigate('App', target);
  };

  const handleIncomingUrl = url => {
    const target = getSharedLinkTarget(url);
    if (!target) return; // not a shared link (e.g. the email /auth/action link)
    pendingLinkRef.current = target;
    openPendingLink();
  };

  useEffect(() => {
    // App opened from a closed state
    Linking.getInitialURL()
      .then(handleIncomingUrl)
      .catch(err => console.log('[AppWrapper] getInitialURL failed:', err?.message));
    // App already running / in background
    const subscription = Linking.addEventListener('url', ({url}) =>
      handleIncomingUrl(url),
    );
    return () => subscription.remove();
    // Mount-only on purpose: the handlers read everything through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After login the root stack swaps Auth -> App; give the App stack a moment
  // to mount before opening a link that was tapped while logged out.
  useEffect(() => {
    if (!isLoggedIn || !pendingLinkRef.current) return;
    const timer = setTimeout(openPendingLink, 500);
    return () => clearTimeout(timer);
  }, [isLoggedIn]);

  // Admin "User Analytics" screen tracking (utils/userActivity.js): reports
  // the focused screen whenever it changes. The route key tells a newly opened
  // screen apart from a params update on the same one.
  const trackedRouteKeyRef = useRef(null);
  const trackCurrentScreen = () => {
    const route = navigationRef.current?.getCurrentRoute();
    if (!route || route.key === trackedRouteKeyRef.current) return;
    if (CONTAINER_ROUTES.includes(route.name)) return;
    trackedRouteKeyRef.current = route.key;
    startPage(screenPath(navigationRef.current.getRootState(), route.name), route.key);
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        navReadyRef.current = true;
        trackCurrentScreen();
        openPendingLink();
      }}
      onStateChange={trackCurrentScreen}>
      <ActivityTracker />
      <RootStack isLoggedIn={isLoggedIn} />
      {showStickyPlayer && <Sticky />}
      {/* {isLoggedIn && showMinistryIcon && <FloatingChatIcon />} */}
    </NavigationContainer>
  );
};

export default AppWrapper;
