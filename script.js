var API_KEY = "AIzaSyBMicpLhsV6XK_z58-LuJc1tHtVm-kX9MI";

var SIGN_UP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY;
var SIGN_IN_URL = "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + API_KEY;

// Show a screen by ID
function showScreen(id) {
  var screens = document.querySelectorAll('.screen');
  for (var i = 0; i < screens.length; i++) {
    screens[i].classList.remove('active');
  }
  document.getElementById(id).classList.add('active');
  
  // Reset signup form when showing signup screen
  if (id === 'signup') {
    resetSignupForm();
  }
}

function resetSignupForm() {
  // Clear input fields
  document.getElementById('signup-email').value = '';
  document.getElementById('signup-pass').value = '';
  document.getElementById('signup-confirm').value = '';
  
  // Clear error messages
  clearError('signup-email-err');
  clearError('signup-pass-err');
  clearError('signup-confirm-err');
  clearError('terms-err');
  clearError('signup-firebase-err');
  
  // Uncheck checkboxes
  var cbSignup = document.getElementById('cb-signup');
  var cbTerms = document.getElementById('cb-terms');
  
  if (cbSignup.classList.contains('checked')) {
    cbSignup.classList.remove('checked');
  }
  if (cbTerms.classList.contains('checked')) {
    cbTerms.classList.remove('checked');
  }
  
  // Reset password fields to type password
  document.getElementById('signup-pass').type = 'password';
  document.getElementById('signup-confirm').type = 'password';
}

// Toggle checkbox and show/hide password inputs
function toggleCheckbox(checkboxId) {
  var box = document.getElementById(checkboxId);
  box.classList.toggle('checked');

  for (var i = 1; i < arguments.length; i++) {
    var input = document.getElementById(arguments[i]);
    if (input) {
      input.type = box.classList.contains('checked') ? 'text' : 'password';
    }
  }
}

// Show error message
function showError(id, message) {
  var el = document.getElementById(id);
  el.textContent = message;
  el.classList.add('show');
}

// Clear error message
function clearError(id) {
  var el = document.getElementById(id);
  el.textContent = '';
  el.classList.remove('show');
}

// Show toast notification
function showToast(message) {
  var toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(function () {
    toast.classList.remove('show');
  }, 3000);
}

// Set button loading state
function setLoading(btnId, loading) {
  var btn = document.getElementById(btnId);
  btn.disabled = loading;
  btn.textContent = loading ? 'Please wait...' : btn.getAttribute('data-label');
}

// Map Firebase error codes to friendly messages
function getFirebaseError(code) {
  var errors = {
    'EMAIL_EXISTS':          'This email is already registered.',
    'INVALID_EMAIL':         'Please enter a valid email address.',
    'WEAK_PASSWORD':         'Password must be at least 6 characters.',
    'EMAIL_NOT_FOUND':       'No account found with this email.',
    'INVALID_PASSWORD':      'Incorrect password. Please try again.',
    'USER_DISABLED':         'This account has been disabled.',
    'TOO_MANY_ATTEMPTS_TRY_LATER': 'Too many attempts. Please try again later.',
    'INVALID_LOGIN_CREDENTIALS': 'Invalid email or password.'
  };
  return errors[code] || 'Something went wrong. Please try again.';
}

// Handle Login
function handleLogin() {
  var email = document.getElementById('login-email').value.trim();
  var pass  = document.getElementById('login-pass').value;
  var valid = true;

  clearError('login-email-err');
  clearError('login-pass-err');
  clearError('login-firebase-err');

  if (email === '') {
    showError('login-email-err', 'Email is required.');
    valid = false;
  }

  if (email && !email.endsWith('@gmail.com')) {
    showError('login-email-err', 'Please enter a valid @gmail.com email address.');
    valid = false;
  }

  if (pass === '') {
    showError('login-pass-err', 'Password is required.');
    valid = false;
  }

  if (!valid) return;

  document.getElementById('login-btn').disabled = true;
  document.getElementById('login-btn').textContent = 'Signing in...';

  var xhr = new XMLHttpRequest();
  xhr.open('POST', SIGN_IN_URL, true);
  xhr.setRequestHeader('Content-Type', 'application/json');

  xhr.onload = function () {
    var data = JSON.parse(xhr.responseText);

    document.getElementById('login-btn').disabled = false;
    document.getElementById('login-btn').textContent = 'Sign In';

    if (xhr.status === 200) {
      document.getElementById('success-email').textContent = 'Logged in as: ' + data.email;
      showScreen('success');
      showToast('Welcome back!');
    } else {
      var code = data.error.message;
      showError('login-firebase-err', getFirebaseError(code));
    }
  };

  xhr.onerror = function () {
    document.getElementById('login-btn').disabled = false;
    document.getElementById('login-btn').textContent = 'Sign In';
    showError('login-firebase-err', 'Network error. Please check your connection.');
  };

  xhr.send(JSON.stringify({
    email: email,
    password: pass,
    returnSecureToken: true
  }));
}

// Handle Signup
function handleSignup() {
  var email   = document.getElementById('signup-email').value.trim();
  var pass    = document.getElementById('signup-pass').value;
  var confirm = document.getElementById('signup-confirm').value;
  var terms   = document.getElementById('cb-terms').classList.contains('checked');
  var valid   = true;

  clearError('signup-email-err');
  clearError('signup-pass-err');
  clearError('signup-confirm-err');
  clearError('terms-err');
  clearError('signup-firebase-err');

  if (email === '') {
    showError('signup-email-err', 'Email is required.');
    valid = false;
  }

  if (email && !email.endsWith('@gmail.com')) {
    showError('signup-email-err', 'Please enter a valid @gmail.com email address.');
    valid = false;
  }

  if (pass.length < 6) {
    showError('signup-pass-err', 'Password must be at least 6 characters.');
    valid = false;
  }

  if (pass !== confirm) {
    showError('signup-confirm-err', 'Passwords do not match.');
    valid = false;
  }

  if (!terms) {
    showError('terms-err', 'Please accept the terms and conditions.');
    valid = false;
  }

  if (!valid) return;

  document.getElementById('signup-btn').disabled = true;
  document.getElementById('signup-btn').textContent = 'Creating account...';

  var xhr = new XMLHttpRequest();
  xhr.open('POST', SIGN_UP_URL, true);
  xhr.setRequestHeader('Content-Type', 'application/json');

  xhr.onload = function () {
    var data = JSON.parse(xhr.responseText);

    document.getElementById('signup-btn').disabled = false;
    document.getElementById('signup-btn').textContent = 'Sign Up';

    if (xhr.status === 200) {
      showToast('Account created! Please sign in.');
      showScreen('login');
    } else {
      var code = data.error.message;
      showError('signup-firebase-err', getFirebaseError(code));
    }
  };

  xhr.onerror = function () {
    document.getElementById('signup-btn').disabled = false;
    document.getElementById('signup-btn').textContent = 'Sign Up';
    showError('signup-firebase-err', 'Network error. Please check your connection.');
  };

  xhr.send(JSON.stringify({
    email: email,
    password: pass,
    returnSecureToken: true
  }));
}

// Handle Logout
function handleLogout() {
  showScreen('login');
  showToast('Logged out successfully.');
}
