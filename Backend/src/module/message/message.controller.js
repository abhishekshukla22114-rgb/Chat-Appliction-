import * as messageService from './message.service.js'
import Api_Response from "../../comman/utiles/Api-response.js"

export const sendMessage = async (req, res) =>{
    const {text} = req.body;
    const {reciverId} = req.params;
    const senderId = req.user.id;

    const newMessage = await messageService.sendMessage(senderId, reciverId, text);
    Api_Response.created(res, "Message sent successfully", newMessage);
};

export const getMessage = async (req, res)=>{
    const {userToChatId} = req.params;
    const myId = req.user.id;

    const message = await messageService.getMessage(myId,userToChatId);
    Api_Response.ok(res, "Message fetched succesfully", message);
};
