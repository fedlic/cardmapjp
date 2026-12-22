'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Settings, UserCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

/**
 * Header account cluster (top-right, all viewports):
 * - Signed out: a single "Login" button (Google OAuth, existing flow).
 * - Signed in: the account (name + icon) linking to /profile, a settings
 *   gear, and Sign Out. There is no standalone settings route — /profile
 *   is where account settings live (edit profile, sign out), so the gear
 *   points there too.
 */
export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSignIn = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
  };

  if (loading) return null;

  if (!user) {
    return (
      <button
        onClick={handleSignIn}
        className="text-sm bg-white/20 hover:bg-white/30 rounded-full px-3 py-1 transition-colors"
      >
        Login
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/profile"
        className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
        aria-label="Your profile"
      >
        <UserCircle className="size-5 shrink-0" aria-hidden="true" />
        <span className="text-sm hidden sm:inline">
          {user.user_metadata?.full_name || user.email?.split('@')[0]}
        </span>
      </Link>
      <Link
        href="/profile"
        className="flex items-center justify-center hover:opacity-80 transition-opacity"
        aria-label="Settings"
        title="Settings"
      >
        <Settings className="size-[18px] shrink-0" aria-hidden="true" />
      </Link>
      <button
        onClick={handleSignOut}
        className="text-xs bg-white/20 hover:bg-white/30 rounded-full px-2 py-1 transition-colors"
      >
        Sign Out
      </button>
    </div>
  );
}
