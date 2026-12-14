'use client';

import { useActionState, useState } from 'react';
import { loginAction, type LoginState } from '@/presentation/actions/auth.actions';

const initialState: LoginState = { error: null, email: '' };

export function useLoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  return {
    state,
    formAction,
    pending,
    showPassword,
    togglePassword: () => setShowPassword((v) => !v),
  };
}
