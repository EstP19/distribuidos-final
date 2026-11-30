import { useState, useCallback, useRef, useEffect } from 'react';

interface UseAuthFormOptions<T> {
  initialValues: T;
  onSubmit: (values: T) => Promise<void>;
  validate?: (values: T) => string | null;
}

export function useAuthForm<T extends Record<string, any>>({
  initialValues,
  onSubmit,
  validate,
}: UseAuthFormOptions<T>) {
  const [values, setValues] = useState<T>(initialValues);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const setValue = useCallback((field: keyof T, val: any) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    setError(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (validate) {
      const validationError = validate(values);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setError(null);
    setLoading(true);

    try {
      await onSubmit(values);
      if (isMountedRef.current) {
        setIsSuccess(true);
      }
    } catch (err: any) {
      if (isMountedRef.current) {
        setError(err?.message || 'Ocurrió un error inesperado. Inténtalo de nuevo.');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [values, validate, onSubmit]);

  return {
    values,
    setValue,
    loading,
    error,
    setError,
    isSuccess,
    setIsSuccess,
    handleSubmit,
  };
}
