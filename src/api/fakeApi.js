import { createJWT } from "../utils/jwt";

// Simple fake DB (demo)
const demoUser = {
  email: "test@example.com",
  password: "123456",
  name: "Demo User",
};

export function fakeLogin({ email, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(async () => {
      if (email === demoUser.email && password === demoUser.password) {
        const token = await createJWT({ email: demoUser.email, name: demoUser.name });
        resolve({ token });
      } else {
        reject(new Error("Invalid email or password"));
      }
    }, 500); 
  });
}
