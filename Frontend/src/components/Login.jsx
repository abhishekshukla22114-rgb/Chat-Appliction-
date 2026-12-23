import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handlerChanges = async (e) => {
    e.preventDefault();

    try {
        const response = await axios.post("http://10.126.6.31:3000/auth/login", {
        email,
        password,
        });
        console.log("User data:", response.data);

        const token =
        response.data.accessToken || response.data.data?.accessToken;
        const userDataa =
        response.data.user || response.data.data?.user || response.data.data;

        if (token) {
        localStorage.setItem("accessToken", token);
        localStorage.setItem("user", JSON.stringify(userDataa));


        }

        alert("Login Successful!!");
        setEmail("");
        setPassword("");
        navigate("/chat");
    } catch (error) {
        console.error("Error:", error.response?.data || error.message);
        alert(error.response?.data?.message || "Login failed");
    }
    };

    return (
    <div className="login-page">
        <h2>Welcome Back</h2>
        <form onSubmit={handlerChanges}>
        <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
        />
        <input
            type="password"
            placeholder="Enter the password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
        />
        <button type="submit"
        
        onClick={()=> navigate("/chat")}>Login</button>
        </form>

        <p className="Login switch">
        <button type="button" className="text-Sbtn" onClick={()=>navigate("/register")}>
            Register
        </button>
        </p>
    </div>
    );
}

export default Login;