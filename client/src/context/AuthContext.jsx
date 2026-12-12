import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import {
    loginUser,
    registerUser,
    getProfile
} from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const handleUnauthorized = () => {
            setUser(null);
        };

        window.addEventListener(
            "sweety:unauthorized",
            handleUnauthorized
        );

        const initializeAuth = async () => {
            const token = localStorage.getItem(
                "sweety_token"
            );

            try {
                if (token) {
                    const data = await getProfile();

                    if (active) {
                        setUser(data.user);
                    }
                }
            } catch (error) {
                if (active) {
                    setUser(null);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        initializeAuth();

        return () => {
            active = false;

            window.removeEventListener(
                "sweety:unauthorized",
                handleUnauthorized
            );
        };
    }, []);

    const login = async (credentials) => {
        const data = await loginUser(credentials);

        localStorage.setItem(
            "sweety_token",
            data.token
        );

        setUser(data.user);

        return data;
    };

    const register = async (credentials) => {
        return await registerUser(credentials);
    };

    const logout = () => {
        localStorage.removeItem("sweety_token");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};