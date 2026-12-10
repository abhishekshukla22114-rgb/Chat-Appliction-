import { Message } from "./message.model.js";
import { getReciverSocketID, io } from "../../../socket.io.js";
import APi_error from "../../comman/utiles/Api-Error.js";
import webpush from "../../comman/config/webpush.js";
import User from "../auth/auth.module.js"; 

const sendMessage = async (senderId, reciverId, text) => {
    if (!text) {
        throw APi_error.badRequest("Message text require");
    }
    const newMessage = await Message.create({
        senderId,
        reciverId,
        text,
    });
    console.log("..........14 message dbme save hogya");
    console.log(".......15 ReciverID---->", reciverId);
    const receiverSocketID = getReciverSocketID(reciverId);
    console.log(".........17", receiverSocketID);
    console.log("newMessage:---> 18", newMessage.text);
    console.log("RECIVER_SOCKETid----->19", newMessage.reciverId);
    console.log("SENDER_SOCKETid---->20", newMessage.senderId);

    if (receiverSocketID) {
        io.to(receiverSocketID).emit("newMessage", newMessage);
        console.log("...............21 ye socke message chal gaya");
    } else {
        const reciverUser = await User.findById(reciverId);
        const senderUser = await User.findById(senderId);

        if (reciverUser?.pushSubscription) {
            const payload = JSON.stringify({
                title: senderUser?.name || "New Message",
                body: newMessage.text,
                senderId: senderId,
            });
            try {
                await webpush.sendNotification(reciverUser.pushSubscription, payload);
                console.log("background push notification sent");
            } catch (err) {
                console.error("Push notification faild:", err.message);
                if (err.statusCode === 410 || err.statusCode === 404) {
                    await User.findByIdAndUpdate(reciverId, { pushSubscription: null });
                }
            }
        }
    }

    console.log(".........22", newMessage);
    return newMessage;
};

const getMessage = async (MyId, userToChatId) => {
    const messages = await Message.find({
        $or: [
            { senderId: MyId, reciverId: userToChatId },
            { senderId: userToChatId, reciverId: MyId },
        ],
    }).sort({ createdAt: 1 });

    return messages;
};

export { sendMessage, getMessage };