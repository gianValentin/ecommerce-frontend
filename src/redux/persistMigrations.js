export const migratePersistedState = async (state) => {
  if (!state || typeof state !== 'object') return state;

  const safeState = { ...state };
  delete safeState.auth;
  delete safeState.user;
  return safeState;
};
