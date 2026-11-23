import axios from "axios";
import { io } from "socket.io-client"
import { useEffect, useState , useRef} from "react";
import { useNavigate } from "react-router-dom";

export default function ChatPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messageText, setMessageText] = useState("");
    const [loading, setLoading] = useState(true);
    const [messages, setMessages] = useState([]);
    const [onlineUsers, setOnlineUsers] = useState([]);

    const socketRef = useRef(null);

    const token = localStorage.getItem("accessToken");
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    useEffect(() => {
    const userId = currentUser._id || currentUser.id; // 1. Naam 'userId' rakha
    if (!userId) return;

    const socket = io("http://localhost:4000", {
    query: { userId }, 
    withCredentials: true,
    });

    socketRef.current = socket;

    socket.on("getOnlineUsers", (users) => {
    setOnlineUsers(users);
    });


    socket.on("newMessage", (incomingMsg) => {
    setMessages((prev) => [
        ...prev,
        {
        id: incomingMsg._id || Date.now(),
        text: incomingMsg.text || incomingMsg.message,
        sender: incomingMsg.senderId === userId ? "me" : "them",
        timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            }),
        },
        ]);
    });

    return () => {
        socket.disconnect();
        socketRef.current = null;
    };
}, [currentUser._id, currentUser.id]); 
    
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
    const handleRefresh = async()=>{
        try{
            const featchForRefersh =  await axios.post("http://localhost:4000/auth/refresh", {
                headers:{
                    withCredentials: true,
                },
            })
            Update(featchForRefersh.data);
            console.log("TOken refreshed successfully");
        }catch(error){
            console.error("Refresh failed:", error.response?.data|| error.message);

        }
        
    }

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

        

        <div style={{ flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
            {messages.length === 0 ? (
            <p style={{ textAlign: "center", color: "#8696a0", fontSize: "13px" }}>
            Chat started with {selectedUser.name}
            </p>
            ) : (
            messages.map((msg) => (
            <div
                key={msg.id}
                style={{
                alignSelf: msg.sender === "me" ? "flex-end" : "flex-start",
                backgroundColor: msg.sender === "me" ? "#005c4b" : "#202c33",
                color: "#e9edef",
                padding: "8px 12px",
                borderRadius: "8px",
                maxWidth: "60%",
                wordBreak: "break-word",
            }}
            >
                <div>{msg.text}</div>
                <div style={{ fontSize: "10px", color: "#8696a0", textAlign: "right", marginTop: "4px" }}>
                    {msg.timestamp}
                </div>
            </div>
        ))
        )}
        </div>

            
            <form

                onSubmit={(e) => {
                e.preventDefault();
                if (!messageText.trim()) return;

                const newMessageObj = {
                    id: Date.now(),
                    text: messageText,
                    sender: "me",
                    timestamp : new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
                };
                console.log("Sending:", messageText);
                setMessages((prev) => [...prev, newMessageObj])
                
                socketRef.current?.emit("send_message", {
                    receiverId: selectedUser._id,
                    text: messageText,
                });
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