import showToast from './toast/showToast';

// A deleted account keeps its data. Logging in to one returns
// account_deleted: true and emails a code; entering it on the OTP screen
// restores the account and returns the real session token (the token in this
// first response is refused by every other API, so never log in with it).
// Returns true when the user was sent to the OTP screen.
export const openAccountRestore = (navigation, response, email) => {
  if (!response?.account_deleted) {
    return false;
  }
  showToast('info', 'Enter the code we emailed you to restore your account.');
  navigation.navigate('Otp', {
    email: response.email || email,
    restoreAccount: true,
  });
  return true;
};
