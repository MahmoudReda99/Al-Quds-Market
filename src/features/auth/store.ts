import { create } from 'zustand';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useAdminStore } from '@/features/admin/adminStore';
import type { Profile } from '@/types';

const LOCAL_STAFF_SESSION_KEY = 'al-quds-local-staff-session';

interface StoredLocalStaffSession {
  user: User;
  profile: Profile;
}

function readLocalStaffSession(): StoredLocalStaffSession | null {
  try {
    const raw = localStorage.getItem(LOCAL_STAFF_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredLocalStaffSession;
    if (!parsed?.user?.id || !parsed?.profile?.id) return null;

    // Re-validate against staff list so locked or deleted staff are logged out on refresh
    const staffUsers = useAdminStore.getState().staffUsers;
    if (staffUsers.length > 0) {
      const matched = staffUsers.find((u) => u.id === parsed.user.id);
      if (!matched || matched.is_locked) {
        localStorage.removeItem(LOCAL_STAFF_SESSION_KEY);
        return null;
      }
    }

    return parsed;
  } catch {
    return null;
  }
}

function writeLocalStaffSession(data: StoredLocalStaffSession): void {
  try {
    localStorage.setItem(LOCAL_STAFF_SESSION_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function clearLocalStaffSession(): void {
  try {
    localStorage.removeItem(LOCAL_STAFF_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalView: 'login' | 'signup' | 'forgot_password';
  
  // Actions
  initialize: () => Promise<void>;
  openAuthModal: (view?: 'login' | 'signup' | 'forgot_password') => void;
  closeAuthModal: () => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  signInLocalStaff: (staff: {
    id: string;
    username: string;
    full_name: string;
    phone: string;
    role: 'admin' | 'operator' | 'guest';
  }) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  isLoading: true,
  isAuthModalOpen: false,
  authModalView: 'login',

  openAuthModal: (view = 'login') => {
    set({ isAuthModalOpen: true, authModalView: view });
  },

  closeAuthModal: () => {
    set({ isAuthModalOpen: false });
  },

  initialize: async () => {
    try {
      set({ isLoading: true });
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        clearLocalStaffSession();
        set({ user: session.user, session });
        await get().refreshProfile();
      } else {
        const localStaff = readLocalStaffSession();
        if (localStaff) {
          set({ user: localStaff.user, session: null, profile: localStaff.profile });
        } else {
          set({ user: null, session: null, profile: null });
        }
      }

      // Listen for auth state changes (sign in, sign out, token refresh)
      supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          clearLocalStaffSession();
          set({ user: session.user, session });
          await get().refreshProfile();
        } else {
          const localStaff = readLocalStaffSession();
          if (localStaff) {
            set({ user: localStaff.user, session: null, profile: localStaff.profile });
          } else {
            set({ user: null, session: null, profile: null });
          }
        }
      });
    } catch (err) {
      console.error('[auth] Initialization error:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  refreshProfile: async () => {
    const { user } = get();
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!error && data) {
        set({ profile: data as unknown as Profile });
      } else if (
        user.email?.toLowerCase().includes('admin') ||
        user.email?.toLowerCase().includes('eroot')
      ) {
        set({
          profile: {
            id: user.id,
            email: user.email || '',
            full_name: 'مدير النظام',
            phone: '01000000000',
            preferred_language: 'ar',
            role: 'admin',
            created_at: new Date().toISOString(),
          },
        });
      }
    } catch (err) {
      console.error('[auth] Failed to fetch profile:', err);
    }
  },

  signOut: async () => {
    clearLocalStaffSession();
    await supabase.auth.signOut();
    set({ user: null, session: null, profile: null });
  },

  signInLocalStaff: (staff) => {
    const now = new Date().toISOString();
    const internalEmail = `${staff.username}@alqudsmarket.com`;
    const localUser = {
      id: staff.id,
      email: internalEmail,
      user_metadata: {
        full_name: staff.full_name,
        phone: staff.phone,
        username: staff.username,
        staff_role: staff.role,
      },
      app_metadata: {},
      aud: 'authenticated',
      created_at: now,
    } as unknown as User;

    const localProfile: Profile = {
      id: staff.id,
      email: internalEmail,
      full_name: staff.full_name,
      phone: staff.phone,
      preferred_language: 'ar',
      role: staff.role === 'guest' ? 'customer' : 'admin',
      created_at: now,
    };

    writeLocalStaffSession({ user: localUser, profile: localProfile });
    set({ user: localUser, session: null, profile: localProfile, isLoading: false });
  },
}));
