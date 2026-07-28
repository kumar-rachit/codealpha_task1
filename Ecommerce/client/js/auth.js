// client/js/auth.js
// Handles the login and registration forms

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('login');

  // Redirect already-logged-in users away from auth pages
  if (Auth.isLoggedIn()) {
    window.location.href = 'dashboard.html';
    return;
  }

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgBox = document.getElementById('form-message');
      const submitBtn = loginForm.querySelector('button[type="submit"]');

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Logging in...';

      try {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        Auth.setSession(
          { _id: data._id, name: data.name, email: data.email, role: data.role },
          data.token
        );
        showToast(`Welcome back, ${data.name.split(' ')[0]}!`, 'success');
        setTimeout(() => (window.location.href = 'index.html'), 500);
      } catch (error) {
        msgBox.textContent = error.message;
        msgBox.className = 'form-message error';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Login';
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgBox = document.getElementById('form-message');
      const submitBtn = registerForm.querySelector('button[type="submit"]');

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      if (password !== confirmPassword) {
        msgBox.textContent = 'Passwords do not match';
        msgBox.className = 'form-message error';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';

      try {
        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, password },
        });
        Auth.setSession(
          { _id: data._id, name: data.name, email: data.email, role: data.role },
          data.token
        );
        showToast('Account created successfully!', 'success');
        setTimeout(() => (window.location.href = 'index.html'), 500);
      } catch (error) {
        msgBox.textContent = error.message;
        msgBox.className = 'form-message error';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
      }
    });
  }
});
