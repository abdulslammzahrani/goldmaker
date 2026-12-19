import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  signIn as supabaseSignIn,
  signUp as supabaseSignUp,
  signOut as supabaseSignOut,
  getSession,
  getCurrentUser,
  onAuthStateChange,
  isAdminUser,
} from '../services/SupabaseAuthService';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

interface AuthContextType {
  // User state
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  
  // Actions
  login: (email: string, password: string, isAdmin?: boolean) => Promise<boolean>;
  logout: () => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  adminLogout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from Supabase or localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      setIsLoading(true);

      try {
        if (isSupabaseConfigured()) {
          // Try to get session from Supabase
          const session = await getSession();
          
          if (session?.user) {
            const supabaseUser = session.user;
            const userEmail = supabaseUser.email || '';
            
            try {
              const isAdmin = await isAdminUser(userEmail);
              
              const authUser: User = {
                id: supabaseUser.id,
                name: supabaseUser.user_metadata?.name || userEmail.split('@')[0],
                email: userEmail,
                role: isAdmin ? 'admin' : 'user',
              };

              if (isAdmin) {
                setAdminUser(authUser);
              } else {
                setUser(authUser);
              }
            } catch (error) {
              console.error('Error checking admin status:', error);
              // Continue with regular user if admin check fails
              const authUser: User = {
                id: supabaseUser.id,
                name: supabaseUser.user_metadata?.name || userEmail.split('@')[0],
                email: userEmail,
                role: 'user',
              };
              setUser(authUser);
            }
          }
        } else {
          // Fallback to localStorage for mock auth
          if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('user');
            const savedAdmin = localStorage.getItem('adminUser');
            
            if (saved) {
              try {
                setUser(JSON.parse(saved));
              } catch (error) {
                console.error('Error parsing saved user:', error);
                localStorage.removeItem('user');
              }
            }
            
            if (savedAdmin) {
              try {
                setAdminUser(JSON.parse(savedAdmin));
              } catch (error) {
                console.error('Error parsing saved admin user:', error);
                localStorage.removeItem('adminUser');
              }
            }
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Continue with empty state on error
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Listen to auth state changes if Supabase is configured
    if (isSupabaseConfigured()) {
      const unsubscribe = onAuthStateChange(async (event, session) => {
        try {
          if (event === 'SIGNED_IN' && session?.user) {
            const supabaseUser = session.user;
            const userEmail = supabaseUser.email || '';
            
            try {
              const isAdmin = await isAdminUser(userEmail);
              
              const authUser: User = {
                id: supabaseUser.id,
                name: supabaseUser.user_metadata?.name || userEmail.split('@')[0],
                email: userEmail,
                role: isAdmin ? 'admin' : 'user',
              };

              if (isAdmin) {
                setAdminUser(authUser);
                setUser(null);
              } else {
                setUser(authUser);
                setAdminUser(null);
              }
            } catch (error) {
              console.error('Error checking admin status in auth state change:', error);
              // Continue with regular user if admin check fails
              const authUser: User = {
                id: supabaseUser.id,
                name: supabaseUser.user_metadata?.name || userEmail.split('@')[0],
                email: userEmail,
                role: 'user',
              };
              setUser(authUser);
              setAdminUser(null);
            }
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
            setAdminUser(null);
          }
        } catch (error) {
          console.error('Error handling auth state change:', error);
        }
      });

      return () => {
        try {
          unsubscribe();
        } catch (error) {
          console.error('Error unsubscribing from auth state changes:', error);
        }
      };
    }
  }, []);

  // Regular user login
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      if (isSupabaseConfigured()) {
        // Use Supabase authentication
        const { user: supabaseUser } = await supabaseSignIn(email, password);
        
        if (supabaseUser) {
          const isAdmin = await isAdminUser(email);
          
          if (isAdmin) {
            // Admins should use adminLogin instead
            await supabaseSignOut();
            return false;
          }

          const authUser: User = {
            id: supabaseUser.id,
            name: supabaseUser.user_metadata?.name || email.split('@')[0],
            email,
            role: 'user',
          };

          setUser(authUser);
          setAdminUser(null);
          return true;
        }
      } else {
        // Fallback to mock authentication
        if (email && password) {
          const newUser: User = {
            id: '1',
            name: 'متداول محترف',
            email,
            role: 'user',
          };
          setUser(newUser);
          localStorage.setItem('user', JSON.stringify(newUser));
          return true;
        }
      }
      
      return false;
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Fallback to mock if Supabase fails
      if (email && password && !isSupabaseConfigured()) {
        const newUser: User = {
          id: '1',
          name: 'متداول محترف',
          email,
          role: 'user',
        };
        setUser(newUser);
        localStorage.setItem('user', JSON.stringify(newUser));
        return true;
      }
      
      return false;
    }
  };

  // Admin login
  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      if (isSupabaseConfigured()) {
        // Use Supabase authentication
        const { user: supabaseUser } = await supabaseSignIn(email, password);
        
        if (supabaseUser) {
          const isAdmin = await isAdminUser(email);
          
          if (!isAdmin) {
            // Regular users cannot access admin panel
            await supabaseSignOut();
            return false;
          }

          const authUser: User = {
            id: supabaseUser.id,
            name: supabaseUser.user_metadata?.name || 'مدير النظام',
            email,
            role: 'admin',
          };

          setAdminUser(authUser);
          setUser(null);
          return true;
        }
      } else {
        // Fallback to mock admin authentication
        const adminCredentials = {
          email: 'admin@maker-ai.com',
          password: 'admin123',
        };

        if (email === adminCredentials.email && password === adminCredentials.password) {
          const newAdmin: User = {
            id: 'admin-1',
            name: 'مدير النظام',
            email,
            role: 'admin',
          };
          setAdminUser(newAdmin);
          localStorage.setItem('adminUser', JSON.stringify(newAdmin));
          return true;
        }
      }
      
      return false;
    } catch (error: any) {
      console.error('Admin login error:', error);
      
      // Fallback to mock if Supabase fails
      const adminCredentials = {
        email: 'admin@maker-ai.com',
        password: 'admin123',
      };

      if (email === adminCredentials.email && password === adminCredentials.password && !isSupabaseConfigured()) {
        const newAdmin: User = {
          id: 'admin-1',
          name: 'مدير النظام',
          email,
          role: 'admin',
        };
        setAdminUser(newAdmin);
        localStorage.setItem('adminUser', JSON.stringify(newAdmin));
        return true;
      }
      
      return false;
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured()) {
      await supabaseSignOut();
    }
    setUser(null);
    localStorage.removeItem('user');
  };

  const adminLogout = async () => {
    if (isSupabaseConfigured()) {
      await supabaseSignOut();
    }
    setAdminUser(null);
    localStorage.removeItem('adminUser');
  };

  // Determine current user (admin takes priority)
  const currentUser = adminUser || user;
  const isAuthenticated = !!currentUser;
  const isAdmin = !!adminUser;

  const value: AuthContextType = {
    user: currentUser,
    isAuthenticated,
    isAdmin,
    isLoading,
    login,
    logout,
    adminLogin,
    adminLogout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook للوصول إلى Auth context
 * @throws Error if used outside AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

