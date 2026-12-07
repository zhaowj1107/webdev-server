import { v4 as uuidv4 } from "uuid";
import model from "./model.ts";

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createUser = (user: any) => {
  const { _id, ...rest } = user;
  return model.create({ ...rest, _id: uuidv4() });
};
export const findAllUsers = () => model.find().sort({ lastName: 1, firstName: 1 });
export const findUserById = (userId: string) => model.findById(userId);
export const findUserByUsername = (username: string) =>
  model.findOne({ username });
export const findUserByCredentials = (username: string, password: string) =>
  model.findOne({ username, password });
export const findUsersByRole = (role: string) => model.find({ role } as any);
export const findUsersByPartialName = (partialName: string) => {
  const regex = new RegExp(escape(partialName), "i");
  return model.find({ $or: [{ firstName: regex }, { lastName: regex }] });
};
export const findUsers = (filter: { role?: string; name?: string }) => {
  const query: any = {};
  if (filter.role) query.role = filter.role;
  if (filter.name) {
    const regex = new RegExp(escape(filter.name), "i");
    query.$or = [{ firstName: regex }, { lastName: regex }];
  }
  return model.find(query).sort({ lastName: 1, firstName: 1 });
};
export const updateUser = (userId: string, user: any) => {
  const { _id, ...updates } = user;
  if (!updates.password) delete updates.password;
  return model.updateOne({ _id: userId }, { $set: updates });
};
export const deleteUser = (userId: string) => model.deleteOne({ _id: userId });
