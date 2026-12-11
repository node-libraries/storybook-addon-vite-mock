export type User = {
  id: number;
  name: string;
};

export const fetchUser = async (id: number): Promise<User> => {
  return { id, name: `Original User ${id}` };
};
