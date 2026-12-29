import { createContext, useCallback, useContext } from 'react';
import { useCachedQuery } from '../utils/dataCache';

const UserContext = createContext({
  user: null,
  setUser: () => {},
  refreshUser: async () => {},
  isInitialLoading: true,
});

export const UserProvider = ({ children }) => {
  const {
    data: user,
    isInitialLoading,
    isValidating,
    mutate,
    refetch,
  } = useCachedQuery('user:me', '/api/users', {
    ttl: 2 * 60 * 1000,
    initialData: null,
  });

  const setUser = useCallback(
    (next) => {
      mutate(next);
    },
    [mutate]
  );

  return (
    <UserContext.Provider
      value={{
        user: user || null,
        setUser,
        refreshUser: refetch,
        isInitialLoading,
        isValidating,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// Custom hook for consuming user
export const useUser = () => useContext(UserContext);
