'use client';

import { useState, useEffect } from 'react';
import {
  ref,
  onValue,
  off,
  Query as RTDBQuery,
  DataSnapshot,
} from 'firebase/database';

export type WithKey<T> = T & { id: string };

export interface UseRtdbListResult<T> {
  data: WithKey<T>[] | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * A React hook to listen to a list of data from Firebase Realtime Database.
 * It automatically handles the conversion of the snapshot into an array of objects,
 * each with its key assigned to an `id` property.
 *
 * @template T The expected type of the data for each item in the list.
 * @param {RTDBQuery | null | undefined} query The Firebase Realtime Database query or reference to listen to.
 * The hook will not perform any action if the query is null or undefined.
 * @returns {UseRtdbListResult<T>} An object containing the list data, loading state, and any error.
 */
export function useRtdbList<T = any>(
  query: RTDBQuery | null | undefined
): UseRtdbListResult<T> {
  const [data, setData] = useState<WithKey<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!query) {
      setIsLoading(false);
      setData(null);
      return;
    }

    const handleValue = (snapshot: DataSnapshot) => {
      if (snapshot.exists()) {
        const list: WithKey<T>[] = [];
        snapshot.forEach((childSnapshot) => {
          list.push({ id: childSnapshot.key, ...childSnapshot.val() } as WithKey<T>);
        });
        setData(list);
      } else {
        setData([]); // Set to empty array if no data exists at the location
      }
      setIsLoading(false);
    };

    const handleError = (err: Error) => {
      console.error('RTDB onValue error:', err);
      setError(err);
      setIsLoading(false);
    };

    onValue(query, handleValue, handleError);

    // Cleanup function to remove the listener when the component unmounts
    // or when the query changes.
    return () => {
      off(query, 'value', handleValue);
    };
  }, [query]); // Re-run the effect if the query object changes

  return { data, isLoading, error };
}
