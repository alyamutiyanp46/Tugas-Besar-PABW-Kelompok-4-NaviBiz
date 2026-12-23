const ACCOUNTS_KEY = 'navibiz_demo_accounts';

const readAccounts = () => {
  try {
    const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
};

const createSession = (account) => {
  const user = {
    id: account.id,
    name: account.full_name,
    full_name: account.full_name,
    email: account.email,
    phone: account.whatsapp_number,
    whatsapp_number: account.whatsapp_number,
  };
  localStorage.setItem('navibiz_token', `demo-${account.id}`);
  localStorage.setItem('navibiz_user', JSON.stringify(user));
  return user;
};

export function registerDemoAccount(form) {
  const accounts = readAccounts();
  const email = form.email.trim().toLowerCase();
  if (accounts.some((account) => account.email === email)) {
    throw new Error('Email sudah terdaftar. Silakan masuk atau gunakan email lain.');
  }

  const account = {
    id: `demo-${Date.now()}`,
    full_name: form.full_name.trim(),
    email,
    whatsapp_number: form.whatsapp_number.trim(),
    password: form.password,
  };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]));
  createSession(account);
}

export function loginDemoAccount(emailValue, password) {
  const email = emailValue.trim().toLowerCase();
  const account = readAccounts().find((item) => item.email === email && item.password === password);
  if (!account) throw new Error('Email atau password salah. Daftar dulu jika belum punya akun.');
  return createSession(account);
}
