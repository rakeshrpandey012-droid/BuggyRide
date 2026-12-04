import { useContext } from 'react';
import { BuggyRideContext } from './BuggyRideContextBase';

export const useBuggyRide = () => {
  const context = useContext(BuggyRideContext);
  if (!context) {
    throw new Error('useBuggyRide must be used within a BuggyRideProvider');
  }
  return context;
};
