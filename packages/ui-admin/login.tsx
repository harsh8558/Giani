'use client';
import { Brand } from './brand';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import {
  Eye,
  EyeOff,
  ArrowRight,
  LogOut,
  Mail,
  LockKeyhole,
} from 'lucide-react';
import { loginSchema, type Login } from '@gianis/validators/auth';

export function PortalFrame({ children }: { children: ReactNode }) {
  return (
    <main className="portal">
      <div className="identity">
        <Brand />
      </div>
      <section className="access-card">{children}</section>
    </main>
  );
}
const labels = { admin: 'HQ Admin', franchise: 'Franchise' };
export function LoginForm({
  panel,
  onLogin,
}: {
  panel: Login['panel'];
  onLogin: (values: Login) => Promise<string | null>;
}) {
  const [visible, setVisible] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Login>({ defaultValues: { panel } });
  const submit = handleSubmit(async (values) => {
    const result = loginSchema.safeParse(values);
    if (!result.success) {
      for (const issue of result.error.issues) {
        if (issue.path[0] === 'email')
          setError('email', { message: 'Enter a valid email address.' });
        if (issue.path[0] === 'password')
          setError('password', { message: 'Enter your password.' });
      }
      return;
    }
    try {
      const message = await onLogin(result.data);
      if (message) setError('root', { message });
    } catch {
      setError('root', {
        message: 'Could not reach the server. Please try again.',
      });
    }
  });
  return (
    <>
      <h1 className="login-title">
        {panel === 'admin' ? 'HQ Sign In' : 'Franchise Sign In'}
      </h1>
      <form onSubmit={submit} noValidate method="post">
        <label htmlFor="email">Email address</label>
        <div className="control">
          <Mail />
          <input
            id="email"
            {...register('email')}
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
          />
        </div>
        {errors.email && <small role="alert">{errors.email.message}</small>}
        <label htmlFor="password">Password</label>
        <div className="control">
          <LockKeyhole />
          <input
            id="password"
            {...register('password')}
            type={visible ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
          />
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {errors.password && (
          <small role="alert">{errors.password.message}</small>
        )}
        {errors.root && <small role="alert">{errors.root.message}</small>}
        <button className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
          <ArrowRight />
        </button>
      </form>
    </>
  );
}
export function AccountView({
  name,
  panel,
  onLogout,
}: {
  name: string;
  panel: Login['panel'];
  onLogout: () => Promise<void>;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <h1>{labels[panel]}</h1>
      <p>
        Signed in as <strong>{name}</strong>
      </p>
      {failed && <small role="alert">Sign out failed. Please try again.</small>}
      <button
        className="primary"
        onClick={() => onLogout().catch(() => setFailed(true))}
      >
        Sign out <LogOut />
      </button>
    </>
  );
}
