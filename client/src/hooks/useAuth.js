import { useContext } from "react";
import AuthContext from "../context/AuthStore";

export const useAuth = () => {
    return useContext(AuthContext);
};