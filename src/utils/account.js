export function accountName(user) {
  return user?.user_metadata?.full_name?.trim() || user?.email?.split('@')[0] || 'Account';
}

export function validateName(value) {
  const name = value.trim();
  if (name.length < 2 || name.length > 100) throw new Error('Enter a full name between 2 and 100 characters.');
  return name;
}

export function accountInitials(user) {
  return accountName(user).split(/\s+/).slice(0, 2).map(part => [...part][0]).join('').toUpperCase();
}
