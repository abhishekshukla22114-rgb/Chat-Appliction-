import {Message} from "./message.model.js"

const sendMessage = async (senderId, reciverId, text)=>{
    const newMessage = await Message.create({
        senderId,
        reciverId,
        text,
    });
    return newMessage
};

const getMessage = async(MyId, userToChatId) =>{
    const messages = await Message.find({
        $or:[
            {senderId: MyId, reciverId: userToChatId},
            {senderId: userToChatId, reciverId:MyId},
        ],
    }).sort({createdAt: 1});

    return messages;
}
export const messageService = {
    sendMessage,
    getMessage,
}