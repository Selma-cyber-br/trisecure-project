
(function () {
  const token = localStorage.getItem('token');
  if (!token) {
    // Save the page they tried to visit so we can redirect back after login
    localStorage.setItem('redirectAfterLogin', window.location.href);
    window.location.replace('login.html');
  }
})();