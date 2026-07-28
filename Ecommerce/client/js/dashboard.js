// client/js/dashboard.js
// User dashboard: view and update profile information

document.addEventListener('DOMContentLoaded', async () => {
  renderNavbar('dashboard');
  renderFooter();

  if (!requireAuth()) return;

  await loadProfile();

  document.getElementById('profile-form').addEventListener('submit', updateProfile);
});

async function loadProfile() {
  try {
    const profile = await apiRequest('/auth/profile', { auth: true });

    document.getElementById('profile-avatar').textContent = profile.name.charAt(0).toUpperCase();
    document.getElementById('profile-name-display').textContent = profile.name;
    document.getElementById('profile-email-display').textContent = profile.email;
    document.getElementById('member-since').textContent = new Date(profile.createdAt).toLocaleDateString(
      'en-IN',
      { year: 'numeric', month: 'long', day: 'numeric' }
    );

    document.getElementById('name').value = profile.name || '';
    document.getElementById('email').value = profile.email || '';
    document.getElementById('phone').value = profile.phone || '';
    document.getElementById('street').value = profile.address?.street || '';
    document.getElementById('city').value = profile.address?.city || '';
    document.getElementById('state').value = profile.address?.state || '';
    document.getElementById('zip').value = profile.address?.zip || '';
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function updateProfile(e) {
  e.preventDefault();
  const submitBtn = document.getElementById('save-profile-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    const body = {
      name: document.getElementById('name').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: {
        street: document.getElementById('street').value.trim(),
        city: document.getElementById('city').value.trim(),
        state: document.getElementById('state').value.trim(),
        zip: document.getElementById('zip').value.trim(),
      },
    };

    const updated = await apiRequest('/auth/profile', {
      method: 'PUT',
      auth: true,
      body,
    });

    // keep local session name in sync with navbar greeting
    const user = Auth.getUser();
    Auth.setSession({ ...user, name: updated.name }, Auth.getToken());

    showToast('Profile updated successfully!', 'success');
    renderNavbar('dashboard');
    loadProfile();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Changes';
  }
}
