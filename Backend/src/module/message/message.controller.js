import * as messageService from './message.service.js'
import Api_Response from "../../comman/utiles/Api-response.js"

export const sendMessage = async (req, res) =>{

    console.log("..........13");
    const {text} = req.body;
    const {reciverId} = req.params;
    const senderId = req.user.id;

    const newMessage = await messageService.sendMessage(senderId, reciverId, text);
    Api_Response.created(res, "Message sent successfully", newMessage);
};

export const getMessage = async (req, res)=>{

    console.log("..........step 2")
    try{
        const {selectUser} = req.params;
        const myId = req.user.id;
        console.log("step.............3")
        const message = await messageService.getMessage(myId,selectUser);
        console.log("step...........4", message);
        Api_Response.ok(res, "Message fetched succesfully", message);
    }catch(err){
        console.error("Message featch nhi huwa" , err);
        console.error("EXACT ERROR IN GET MESSAGE:", err);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
    
};
