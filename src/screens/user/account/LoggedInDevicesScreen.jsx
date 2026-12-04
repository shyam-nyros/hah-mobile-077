import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  Alert,
  RefreshControl,
} from 'react-native';
import React from 'react';
import tw from 'twrnc';
import {useDispatch} from 'react-redux';
import showToast from '../../../utils/toast/showToast';
import LoadingSpinner from '../../../components/LoadingSpinner';
import {replaceToken} from '../../../features/auth/authSlice';
import {
  useGetLoggedInDevicesAPIQuery,
  useLogoutDeviceAPIMutation,
  useLogoutOtherDevicesAPIMutation,
} from '../../../features/auth/authApiSlice';

const PLATFORM_TEXT = {web: 'Website', ios: 'iOS app', android: 'Android app'};

// "Active now", "5 min ago", "3 hours ago", "2 days ago"
const timeAgo = date => {
  if (!date) {
    return '';
  }
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (mins < 5) {
    return 'Active now';
  }
  if (mins < 60) {
    return `Active ${mins} min ago`;
  }
  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return `Active ${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
  const days = Math.floor(hours / 24);
  return `Active ${days} day${days > 1 ? 's' : ''} ago`;
};

const formatDate = date =>
  date
    ? new Date(date).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

const LoggedInDevicesScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const {data, isLoading, isFetching, refetch} = useGetLoggedInDevicesAPIQuery();
  const [logoutDeviceAPI, {isLoading: isLoggingOut}] =
    useLogoutDeviceAPIMutation();
  const [logoutOtherDevicesAPI, {isLoading: isLoggingOutAll}] =
    useLogoutOtherDevicesAPIMutation();

  const sessions = data?.sessions || [];
  const others = sessions.filter(s => !s.is_current);

  const confirmLogoutDevice = session => {
    Alert.alert(
      'Log out this device?',
      `${session.label} will be logged out of your account.`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Log out',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await logoutDeviceAPI(session._id).unwrap();
              showToast('success', res?.msg || 'Device logged out');
              refetch();
            } catch (error) {
              showToast('error', error?.data?.msg || 'Something went wrong');
            }
          },
        },
      ],
    );
  };

  const confirmLogoutOthers = () => {
    Alert.alert(
      'Log out of all other devices?',
      'Every other phone and browser will be logged out of your account. You will stay logged in on this device.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Log out all',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await logoutOtherDevicesAPI().unwrap();
              // This device gets a new token; the old one no longer works
              if (res?.token) {
                dispatch(replaceToken({token: res.token}));
              }
              showToast('success', res?.msg || 'Logged out of other devices');
              refetch();
            } catch (error) {
              showToast('error', error?.data?.msg || 'Something went wrong');
            }
          },
        },
      ],
    );
  };

  const renderDevice = session => (
    <View
      key={session._id}
      style={tw`px-3 py-[14px] w-full bg-[#040641] bg-opacity-6 rounded-[12px] mb-2 flex-row items-center justify-between`}>
      <View style={tw`flex-1 pr-2`}>
        <Text style={tw`text-[15px] text-[#040641] font-medium`}>
          {session.label}
        </Text>
        <Text style={tw`text-[12px] text-[#666] mt-1`}>
          {PLATFORM_TEXT[session.platform] || 'Unknown'}
          {session.is_current ? '' : ` · ${timeAgo(session.last_active_at)}`}
        </Text>
        {session.signed_in_at ? (
          <Text style={tw`text-[12px] text-[#999] mt-[2px]`}>
            Logged in {formatDate(session.signed_in_at)}
          </Text>
        ) : null}
      </View>
      {session.is_current ? (
        <Text style={tw`text-[12px] text-[#0077B6] font-medium`}>
          This device
        </Text>
      ) : (
        <TouchableOpacity
          style={tw`px-3 py-[6px] rounded-[8px] border border-[#E53935]`}
          disabled={isLoggingOut || isLoggingOutAll}
          onPress={() => confirmLogoutDevice(session)}>
          <Text style={tw`text-[13px] text-[#E53935]`}>Log out</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={tw`bg-white flex-1`}>
      {(isLoading || isLoggingOut || isLoggingOutAll) && <LoadingSpinner />}
      {/* Header */}
      <SafeAreaView style={tw`bg-[#0077B6]`}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <View style={tw`mx-2 flex-row py-4 items-center`}>
            <View>
              <Image
                source={require('../../../assets/images/chevronlefticon.png')}
                style={tw`w-[26px] h-[26px]`}
              />
            </View>
            <Text style={tw`text-xl text-[#fff] font-medium`}>
              Logged-in Devices
            </Text>
          </View>
        </TouchableOpacity>
      </SafeAreaView>

      {/* Body */}
      <ScrollView
        style={tw`bg-white`}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
          />
        }>
        <View style={tw`mx-4 mt-4`}>
          <Text style={tw`text-[13px] text-[#666] mb-3`}>
            These are the phones and browsers where your account is logged in.
            If you don't recognise a device, log it out and change your
            password.
          </Text>

          {sessions.map(renderDevice)}

          {!isLoading && others.length === 0 ? (
            <Text style={tw`text-[13px] text-[#999] mt-2 text-center`}>
              Your account isn't logged in on any other device.
            </Text>
          ) : null}

          {others.length > 0 ? (
            <TouchableOpacity
              style={tw`mt-4 py-3 rounded-[12px] bg-[#E53935] items-center`}
              disabled={isLoggingOut || isLoggingOutAll}
              onPress={confirmLogoutOthers}>
              <Text style={tw`text-[15px] text-white font-medium`}>
                Log out of all other devices
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
};

export default LoggedInDevicesScreen;
