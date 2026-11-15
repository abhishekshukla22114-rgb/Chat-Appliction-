import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ChatPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messageText, setMessageText] = useState("");
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("accessToken");
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

    useEffect(() => {
    const fetchUsers = async () => {
        try {
        const res = await axios.get("http://localhost:4000/auth/users", {
            headers: {
            Authorization: `Bearer ${token}`,
            },
        });
        console.log("Fetched users:", res.data);
        setUser(res.data.data || res.data.user || res.data || []);
        } catch (error) {
        console.error("User fetch error:", error.response?.status, error.message);
        } finally {
        setLoading(false);
        }
    };

    if (token) {
        fetchUsers();
    } else {
        setLoading(false);
    }
    }, [token]);

    const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    navigate("/login");
    };

    return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", backgroundColor: "#111b21", color: "#e9edef", fontFamily: "sans-serif" }}>
        
        <div style={{ width: "350px", borderRight: "1px solid #222e35", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "15px", backgroundColor: "#202c33", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>{currentUser.name || "My Chats"}</strong>
            <button
            onClick={handleLogout}
            style={{ backgroundColor: "#ef4444", color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" }}
            >
            Logout
            </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
            {loading ? (
            <p style={{ padding: "20px", color: "#8696a0" }}>Loading contacts...</p>
            ) : user.length === 0 ? (
            <p style={{ padding: "20px", color: "#8696a0" }}>No other users found</p>
            ) : (
            user.map((u) => (
                <div
                key={u._id}
                onClick={() => setSelectedUser(u)}
                style={{
                    padding: "14px 16px",
                    cursor: "pointer",
                    borderBottom: "1px solid #222e35",
                    backgroundColor: selectedUser?._id === u._id ? "#2a3942" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                }}
                >
                <div style={{ width: "42px", height: "42px", borderRadius: "50%", backgroundColor: "#00a884", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#111b21" }}>
                    {(u.name || u.email || "U").charAt(0).toUpperCase()}
                </div>
                <div>
                    <div style={{ fontWeight: "600" }}>{u.name || "User"}</div>
                    <div style={{ fontSize: "12px", color: "#8696a0" }}>{u.email}</div>
                </div>
                </div>
            ))
            )}
        </div>
        </div>

    
        <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: "#0b141a" }}>
        {!selectedUser ? (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#8696a0" }}>
            <h2>Select a user from the left to start chatting</h2>
            </div>
        ) : (
            <>
            <div style={{ padding: "15px 20px", backgroundColor: "#202c33", borderBottom: "1px solid #222e35" }}>
                <div style={{ fontWeight: "600" }}>{selectedUser.name}</div>
                <div style={{ fontSize: "12px", color: "#8696a0" }}>{selectedUser.email}</div>
            </div>

            <div style={{ flex: 1, padding: "20px", overflowY: "auto" }}>
                <p style={{ textAlign: "center", color: "#8696a0", fontSize: "13px" }}>
                Chat started with {selectedUser.name}
                </p>
            </div>

            <form
                onSubmit={(e) => {
                e.preventDefault();
                if (!messageText.trim()) return;
                console.log("Sending:", messageText);
                setMessageText("");
                }}
                style={{ padding: "12px 16px", backgroundColor: "#202c33", display: "flex", gap: "10px" }}
            >
                <input
                type="text"
                placeholder="Type a message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "none", backgroundColor: "#2a3942", color: "#e9edef", outline: "none" }}
                />
                <button
                type="submit"
                style={{ backgroundColor: "#00a884", color: "#111b21", fontWeight: "bold", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer" }}
                >
                Send
                </button>
            </form>
            </>
        )}
        </div>
    </div>
    );
}