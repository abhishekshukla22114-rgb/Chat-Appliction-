import { Message } from "./message.model.js";
import { getReciverSocketID, io } from "../../../socket.io.js";
import APi_error from "../../comman/utiles/Api-Error.js";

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
    console.log("RECIVER_SOCKETid----->19",newMessage.reciverId);
    console.log("SENDER_SOCKETid---->20",newMessage.senderId);

    if (receiverSocketID) {
        io.to(receiverSocketID).emit("newMessage", newMessage);
        console.log("...............21 ye socke message chal gaya");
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