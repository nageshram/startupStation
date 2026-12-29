import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkLoginStatus } from '../utils/checkLoginStatus';
import { getCachedData } from '../utils/dataCache';
import { PageShellSkeleton } from './Skeletons';

const ProtectedRoute = ({ children }) => {
  const cachedAuth = getCachedData('auth:status');
  const [checking, setChecking] = useState(cachedAuth === undefined);
  const [isAuth, setIsAuth] = useState(Boolean(cachedAuth));
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    checkLoginStatus()
      .then((loggedIn) => {
        if (!active) return;
        if (loggedIn) {
          setIsAuth(true);
        } else {
          setIsAuth(false);
          navigate('/login', { replace: true });
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  if (checking && !isAuth) return <PageShellSkeleton />;
  return isAuth ? children : null;
};

export default ProtectedRoute;
