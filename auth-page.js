(() => {
  'use strict';
  const config = window.LUMINA_CONFIG;
  const message = document.getElementById('auth-message');
  const form = document.getElementById('auth-form');
  const button = document.getElementById('auth-submit');
  const isSignup = document.body.dataset.authPage === 'signup';

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle('is-error', isError);
  }
  if (!window.supabase?.createClient || !config?.supabaseUrl || !config?.supabasePublishableKey) {
    showMessage('Supabase is not configured. Check supabase-config.js.', true);
    return;
  }
  const client = window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
  });
  client.auth.getSession().then(({ data }) => {
    if (data?.session) window.location.replace('index.html');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    button.disabled = true;
    button.textContent = isSignup ? 'Creating account…' : 'Signing in…';
    showMessage('');
    try {
      if (isSignup) {
        const username = document.getElementById('auth-username').value.trim();
        const { data, error } = await client.auth.signUp({ email, password, options: { data: { username } } });
        if (error) throw error;
        if (!data.session) throw new Error('Supabase is still asking for email confirmation. Disable Confirm email in Authentication → Providers.');
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      window.location.replace('index.html');
    } catch (error) {
      showMessage(error.message || 'Could not complete your request.', true);
      button.disabled = false;
      button.innerHTML = `${isSignup ? 'Create account' : 'Sign in'} <span aria-hidden="true">→</span>`;
    }
  });
})();
