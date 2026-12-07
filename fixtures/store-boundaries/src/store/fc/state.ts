export const rootState = () => {
  return { count: 0 };
};

export type RootState = ReturnType<typeof rootState>;
