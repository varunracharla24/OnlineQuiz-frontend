const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const login = async (username, password) => {
  await delay(800);
  if (username && password) {
    const token = 'mock-jwt-token-' + Math.random().toString(36).substring(7);
    const role = username.toLowerCase() === 'admin' ? 'admin' : 'student';
    return { token, user: { username, role } };
  }
  throw new Error("Invalid credentials");
};

export const register = async (username, password) => {
  await delay(1000);
  if (username && password) {
    return { success: true };
  }
  throw new Error("Registration failed");
};