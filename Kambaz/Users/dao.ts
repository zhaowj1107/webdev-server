import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database/index.ts";

export default function UsersDao(db: Database) {
  const createUser = (user: any) => {
    const newUser = { ...user, _id: uuidv4() };
    db.users = [...db.users, newUser];
    return newUser;
  };
  const findAllUsers = () => db.users;
  const findUserById = (userId: string) =>
    db.users.find((user) => user._id === userId);
  const findUserByUsername = (username: string) =>
    db.users.find((user) => user.username === username);
  const findUserByCredentials = (username: string, password: string) =>
    db.users.find(
      (user) => user.username === username && user.password === password,
    );
  const updateUser = (userId: string, user: any) => {
    db.users = db.users.map((u) =>
      u._id === userId ? { ...u, ...user, _id: userId } : u,
    );
    return findUserById(userId);
  };
  const deleteUser = (userId: string) => {
    db.users = db.users.filter((u) => u._id !== userId);
  };
  return {
    createUser,
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserByCredentials,
    updateUser,
    deleteUser,
  };
}
