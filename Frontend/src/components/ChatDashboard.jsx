import axios from "axios";
import {  io } from "socket.io-client"
import { useEffect, useState , useRef} from "react";
import { useNavigate } from "react-router-dom";
import { connectSocket, getSocket, disconnectSocket } from "../socket/socket.js";

function urlBase64(base64String){
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g,"/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for(let i = 0; i < rawData.length; ++i){
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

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
    // console.log("MY current user.....->", currentUser);
    const userId = currentUser?.User_data?._id || currentUser?.User_data?.id;

    useEffect(()=>{
        const setupPushNotification = async() =>{
            if(!("serviceWorker" in navigator) || !("PushManager" in window)) return;
            if(!token || !userId) return;
            
            try{
                const permission = await Notification.requestPermission();
                if(permission !== "granted") return;
                
                const registration = await navigator.serviceWorker.register("/sw.js");
                await navigator.serviceWorker.ready;

                let subscription = await registration.pushManager.getSubscription();
                if(!subscription){
                    const publickey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
                    subscription = await registration.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey:urlBase64(publickey),
                    });
                }
                console.log("...........B");
                await axios.post("http://localhost:3000/auth/save-subscription",{subscription},
                    {headers:{Authorization:`Bearer ${token}`}}
                );
                console.log("Push subscription saved to backend");

            }catch(err){
                console.error("Push setup failed", err);
            }
        }
        setupPushNotification();
    }, [token, userId]);

    useEffect(()=>{
        const fetchChatHistory = async ()=>{
            if(!selectedUser || !token) return;
            console.log(".........step 1")
            try{
                const res = await axios.get(`http://localhost:3000/messages/reload/${selectedUser._id}`,
                    {
                        headers:{
                            Authorization:`Bearer ${token}`
                        },
                    }
                );
                const rawMessage = res.data.data || [];

                const formattedMessages = rawMessage.map((msg) =>({
                    id: msg._id,
                    text: msg.text,
                    sender: msg.senderId == userId ? "me" : "them",
                    timestamp: new Date(msg.createdAt).toLocaleTimeString([],{
                        hour: "2-digit",
                        minute:"2-digit",
                    }),
                }));
                setMessages(formattedMessages);
            }catch(error){
                console.error("Chat histroy featch error:", error.response?.data || error.message);
                setMessages([]);
            }
        }

        fetchChatHistory();
    }, [selectedUser, token, userId])

    useEffect(() =>{

        console.log("Socket connection hone wala  h..............1")

    
        console.log("socket connect ho rha ha............2")
        const socket = connectSocket(userId);
        console.log(`Socket Connected --> ${userId}`);

        socket.on("getOnlineUsers",(users) =>{
            setOnlineUsers(users);
        });

        return()=>{
            socket.off("getOnlineUsers");
        }
        
        
    },[userId])

    useEffect(() => {
    console.log("Socket connect ho gya ha.........3");

    const socket = getSocket();
    if (!socket) return; 
    console.log("............24", socket);

    socket.on("newMessage", (incomingMsg) => {
        console.log("............23 backend se message agya", incomingMsg);

        const isDifferentChat = !selectedUser || incomingMsg.senderId !== selectedUser._id;
        const isTabHidden = document.hidden;

        
        if ((isDifferentChat || isTabHidden) && Notification.permission === "granted") {
            console.log("USER me kya aa raha ha......", user);
            const senderObj = user.find((u) => u._id === incomingMsg.senderId);
            new Notification(senderObj?.name || "New Message", {
                body: incomingMsg.text || incomingMsg.message,
                icon: "/vite.svg",
            });
        }


        if (selectedUser && incomingMsg.senderId === selectedUser._id) {
            console.log("Socket connect ho gya ha...........4");
            setMessages((prev) => [
                ...prev,
                {
                    id: incomingMsg._id || Date.now(),
                    text: incomingMsg.text || incomingMsg.message,
                    sender: "them",
                    timestamp: new Date(incomingMsg.createdAt || Date.now()).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                    }),
                },
            ]);
        }
    });

    return () => {
        socket.off("newMessage");
    };
}, [selectedUser, user]);

    useEffect(() => {
    const fetchUsers = async () => {
        try {
            console.log(".........A")
            const res = await axios.get("http://localhost:3000/auth/users", {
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

    const handleLogout = async() => {
                
        try{
            const accessToken = localStorage.getItem("accessToken");
            if(accessToken){
                await axios.post(
                    "http://localhost:3000/auth/remove-subscription",{},
                    {
                        headers:{Authorization:`Bearer ${accessToken}`,
                            withCredentials:true,
                        }
                    }
                )
            };
        }catch(err){
            console.error("Failed to remove push subscription on logout:", err);

        }finally{
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
            navigate("/login");
        }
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

                onSubmit={async(e) => {
                    console.log("..........8")
                e.preventDefault();
                if (!messageText.trim() || !selectedUser) return;
                
                console.log("..............9")
                setMessageText("");

                const newMessageObj = {
                    id: Date.now(),
                    text: messageText,
                    sender: "me",
                    timestamp : new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
                };
                console.log("............10",messageText);
                console.log("Sending:", messageText);
                setMessages((prev) => [...prev, newMessageObj])
                // console.log(`........11 user id" ${selectedUser._id}`);
                try{
                    await axios.post(
                        `http://localhost:3000/messages/send/${selectedUser._id}`,{
                        text: messageText},
                        {headers:{
                            Authorization: `Bearer ${token}`,
                        }},
                    )
                }catch(err){
                    console.error("message send faild:", err.response?.data || err.message);

                }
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